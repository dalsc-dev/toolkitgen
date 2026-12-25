import type { PresetConfig } from '@lib/presets';

interface EnvPresetSpec {
  preset: string;
  label: string;
  name: string;
  title: string;
  description: string;
  quickAnswer: string;
  patternsNote: string;
  beforeExample: string;
  afterExample: string;
  edgeCaseNote: string;
  rows: Array<{ field: string; risk: string; placeholder: string; keptSafe: string }>;
}

function buildPresetArticle(spec: EnvPresetSpec): string {
  const trs = spec.rows
    .map(
      (r) => `<tr>
      <td class="px-5 py-3 font-mono font-bold text-slate-900">${r.field}</td>
      <td class="px-5 py-3 text-slate-700">${r.risk}</td>
      <td class="px-5 py-3 font-mono text-emerald-700">${r.placeholder}</td>
      <td class="px-5 py-3 text-slate-600">${r.keptSafe}</td>
    </tr>`
    )
    .join('\n');

  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  return `<section class="space-y-6">
  <h2>${spec.name}: What Gets Scrubbed vs Preserved</h2>
  <p>${spec.patternsNote}</p>
  <div class="overflow-x-auto my-6 rounded-2xl border border-slate-200 shadow-sm" tabindex="0" role="region" aria-label="${spec.name} pattern table">
    <table class="min-w-full text-left text-sm whitespace-nowrap">
      <thead class="bg-slate-900 text-white uppercase text-[10px] font-black tracking-widest">
        <tr>
          <th class="px-5 py-3">Key / Pattern</th>
          <th class="px-5 py-3">Why It Leaks</th>
          <th class="px-5 py-3">Placeholder</th>
          <th class="px-5 py-3">Non-Secret Preserved</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-100 bg-white">
        ${trs}
      </tbody>
    </table>
  </div>
  <h3>Before &amp; After Example</h3>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div class="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
      <p class="text-xs font-bold uppercase tracking-wider text-rose-800 mb-2">Before (Raw Input)</p>
      <pre class="text-xs font-mono text-slate-800 overflow-x-auto m-0 whitespace-pre">${escapeHtml(spec.beforeExample)}</pre>
    </div>
    <div class="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
      <p class="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">After (Scrubbed)</p>
      <pre class="text-xs font-mono text-slate-800 overflow-x-auto m-0 whitespace-pre">${escapeHtml(spec.afterExample)}</pre>
    </div>
  </div>
  <h3>Edge Case to Review Manually</h3>
  <p>${spec.edgeCaseNote} Because detection is heuristic, check the Replacement Diff tab before pasting output externally. For screenshot captures, pair with <a href="/tool/screenshot_secret_scanner">Screenshot API-Key &amp; Secret Redactor</a>.</p>
</section>`;
}

const SPECS: EnvPresetSpec[] = [
  {
    preset: 'dotenv',
    label: '.env Files',
    name: '.env File Secret Scrubber',
    title: '.env File Secret Scrubber | Toolkit Gen',
    description: 'Scrub API keys, database URLs, and passwords from .env files into deterministic placeholders while keeping non-secret config flags intact.',
    quickAnswer: 'Load a .env file to replace AWS keys, OpenAI/Anthropic tokens, Stripe secrets, and database URLs with deterministic placeholders like <AWS_KEY_1> while preserving NODE_ENV, PORT, and placeholder docs such as YOUR_API_KEY_HERE.',
    patternsNote: 'Dotenv files mix harmless runtime flags (NODE_ENV, PORT, FEATURE_FLAG) alongside high-value credentials. This preset targets known key prefixes, database URIs with embedded passwords, and sensitive key suffixes (*_SECRET, *_TOKEN, *_PASSWORD) while leaving example placeholders untouched.',
    beforeExample: `NODE_ENV=production\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nDATABASE_URL=postgres://app:S3cr3tPass@10.24.8.15:5432/prod\nDOCS_KEY=YOUR_API_KEY_HERE`,
    afterExample: `NODE_ENV=production\nAWS_ACCESS_KEY_ID=<AWS_KEY_1>\nDATABASE_URL=<DB_URL_1>\nDOCS_KEY=YOUR_API_KEY_HERE`,
    edgeCaseNote: 'Custom variable names without standard suffixes (such as MY_VENDOR_ID=9f8e7d6c5b4a) will not trigger the generic assignment heuristic.',
    rows: [
      { field: 'OPENAI_API_KEY / ANTHROPIC_API_KEY', risk: 'Direct paid API billing & data access', placeholder: '<OPENAI_KEY_1>', keptSafe: 'YOUR_API_KEY_HERE' },
      { field: 'DATABASE_URL', risk: 'Embedded user:pass@host credentials', placeholder: '<DB_URL_1>', keptSafe: 'PORT=5432, NODE_ENV=production' },
      { field: 'AWS_ACCESS_KEY_ID / *_SECRET', risk: 'IAM cloud access & signing keys', placeholder: '<AWS_KEY_1>', keptSafe: '${VAULT_SECRET} references' },
    ],
  },
  {
    preset: 'stack-trace',
    label: 'Stack Traces',
    name: 'Stack Trace Secret & Token Scrubber',
    title: 'Stack Trace Secret Scrubber | Toolkit Gen',
    description: 'Sanitize Node.js, Python, and Java stack traces by scrubbing Bearer JWTs, database connection strings, emails, and IPs before sharing.',
    quickAnswer: 'Stack traces frequently echo full database connection strings, Authorization Bearer JWTs, and client IP addresses inside exception messages. This preset scrubs those tokens deterministically while keeping file paths, line numbers, and runtime version numbers readable.',
    patternsNote: 'Exception dumps from ORMs, HTTP clients, and middleware often serialize request headers or connection URIs verbatim. Deterministic placeholders preserve whether two frames reference the same failing connection or token.',
    beforeExample: `Error: ECONNREFUSED postgres://svc:Tr0ub4dor99@192.168.42.18:5432/app\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c\nClient IP: 203.0.113.45 (v20.11.1)`,
    afterExample: `Error: ECONNREFUSED <DB_URL_1>\nAuthorization: Bearer <JWT_1>\nClient IP: <IP_1> (v20.11.1)`,
    edgeCaseNote: 'Query-string secrets inside custom URLs (such as ?signature=abc123) should be inspected in the diff view before posting to public GitHub issues.',
    rows: [
      { field: 'Authorization: Bearer ...', risk: 'Live session or service JWT replay', placeholder: '<JWT_1>', keptSafe: 'HTTP status codes & stack frame lines' },
      { field: 'postgres:// / mongodb+srv://', risk: 'ORM connection error leaks DB password', placeholder: '<DB_URL_1>', keptSafe: 'v20.11.1 runtime semver strings' },
      { field: 'Client IPv4', risk: 'Exposes internal subnet or user IP', placeholder: '<IP_1>', keptSafe: '127.0.0.1 loopback addresses' },
    ],
  },
  {
    preset: 'kubernetes-yaml',
    label: 'Kubernetes YAML',
    name: 'Kubernetes YAML Secret Scrubber',
    title: 'Kubernetes YAML Secret Scrubber | Toolkit Gen',
    description: 'Redact stringData credentials, webhook secrets, and database URIs from Kubernetes Secret and Deployment manifests locally in your browser.',
    quickAnswer: 'Scrub Kubernetes Secret and Deployment YAML manifests before sharing cluster configs for troubleshooting. Replaces stringData values, cloud API keys, and DB URIs with placeholders while preserving apiVersion, kind, namespace, and replica counts.',
    patternsNote: 'Kubernetes manifests often embed plain-text credentials under stringData or env[].value entries. Keeping structural keys (kind, metadata, namespace) intact lets reviewers diagnose YAML syntax and RBAC issues without seeing live credentials.',
    beforeExample: `stringData:\n  DATABASE_URL: "mongodb+srv://k8s:M0ngoPass88@cluster0.internal/orders"\n  WEBHOOK_SECRET: "whsec_98a7bc65de43fg21hi09jk87"\n  LOG_LEVEL: "info"`,
    afterExample: `stringData:\n  DATABASE_URL: "<DB_URL_1>"\n  WEBHOOK_SECRET: "<SECRET_1>"\n  LOG_LEVEL: "info"`,
    edgeCaseNote: 'Base64-encoded values under a Kubernetes Secret data: block (rather than stringData:) may not look like standard key prefixes unless the key name ends in SECRET, TOKEN, or PASSWORD.',
    rows: [
      { field: 'stringData.DATABASE_URL', risk: 'Cluster database password exposure', placeholder: '<DB_URL_1>', keptSafe: 'apiVersion, kind, namespace' },
      { field: 'ANTHROPIC_API_KEY / WEBHOOK_SECRET', risk: 'Third-party API & webhook forgery', placeholder: '<ANTHROPIC_KEY_1>', keptSafe: 'LOG_LEVEL, REPLICA_COUNT' },
      { field: 'PEM TLS private keys', risk: 'Ingress TLS certificate compromise', placeholder: '<PRIVATE_KEY_1>', keptSafe: 'Port & targetPort numbers' },
    ],
  },
  {
    preset: 'docker-compose',
    label: 'Docker Compose',
    name: 'Docker Compose Secret Scrubber',
    title: 'Docker Compose Secret Scrubber | Toolkit Gen',
    description: 'Remove Redis passwords, Slack tokens, JWT signing secrets, and admin emails from docker-compose.yml before asking for help.',
    quickAnswer: 'Sanitize docker-compose.yml files by scrubbing inline environment credentials, Redis/Postgres URLs, and Slack tokens while preserving image tags, port mappings, volumes, and 127.0.0.1 bind addresses.',
    patternsNote: 'Developers frequently paste docker-compose.yml files when debugging container networking or startup crashes. This preset masks inline secrets while leaving image tags (like ghcr.io/acme/api:2.4.1) and local port bindings readable.',
    beforeExample: `environment:\n  REDIS_URL: redis://default:R3disAuthPass22@10.0.4.19:6379/0\n  JWT_SECRET: "super_long_signing_key_9f8e7d6c"\nports:\n  - "127.0.0.1:8080:8080"`,
    afterExample: `environment:\n  REDIS_URL: <DB_URL_1>\n  JWT_SECRET: "<SECRET_1>"\nports:\n  - "127.0.0.1:8080:8080"`,
    edgeCaseNote: 'Secrets passed via command-line flags inside a command: array (such as --requirepass mypass) do not use key=value syntax and should be verified manually.',
    rows: [
      { field: 'REDIS_URL / DATABASE_URL', risk: 'Cache & database password leak', placeholder: '<DB_URL_1>', keptSafe: 'image: repo/app:2.4.1 tags' },
      { field: 'SLACK_BOT_TOKEN / JWT_SECRET', risk: 'Workspace bot & token signing leak', placeholder: '<SLACK_TOKEN_1>', keptSafe: '127.0.0.1:8080:8080 port binds' },
      { field: 'ADMIN_EMAIL', risk: 'Internal contact exposure', placeholder: '<EMAIL_1>', keptSafe: 'NODE_ENV: production' },
    ],
  },
  {
    preset: 'nginx-config',
    label: 'Nginx Config',
    name: 'Nginx Config Secret & IP Scrubber',
    title: 'Nginx Config Secret Scrubber | Toolkit Gen',
    description: 'Scrub hardcoded proxy_set_header Authorization tokens, API keys, and upstream private IPs from nginx.conf before sharing configs.',
    quickAnswer: 'Clean nginx.conf reverse-proxy snippets before sharing on forums or with AI assistants. Redacts hardcoded Authorization headers, upstream API keys, internal IPv4 addresses, and admin emails while keeping listen ports and directives intact.',
    patternsNote: 'Reverse-proxy configs occasionally hardcode upstream bearer tokens, X-Api-Key headers, or internal VPC IP addresses. Replacing repeated upstream IPs with <IP_1> preserves routing consistency across set and proxy_pass directives.',
    beforeExample: `set $upstream_host 10.14.22.9;\nproxy_set_header Authorization "Bearer sk-proj-DemoNginxProxyToken1234567890ab";\nproxy_pass http://10.14.22.9:8080;`,
    afterExample: `set $upstream_host <IP_1>;\nproxy_set_header Authorization "Bearer <OPENAI_KEY_1>";\nproxy_pass http://<IP_1>:8080;`,
    edgeCaseNote: 'Internal server_name hostnames (such as api.internal.acme.io) are not masked automatically because domain names are often needed for TLS/SNI debugging.',
    rows: [
      { field: 'proxy_set_header Authorization', risk: 'Upstream API credential leak', placeholder: '<OPENAI_KEY_1>', keptSafe: 'listen 443 ssl directives' },
      { field: 'X-Api-Key header', risk: 'Static gateway key disclosure', placeholder: '<GOOGLE_KEY_1>', keptSafe: 'proxy_pass scheme & port' },
      { field: 'Upstream VPC IPv4', risk: 'Internal network topology leak', placeholder: '<IP_1>', keptSafe: '127.0.0.1 local upstreams' },
    ],
  },
  {
    preset: 'json-logs',
    label: 'JSON Logs',
    name: 'JSON Log Secret & PII Scrubber',
    title: 'JSON Log Secret Scrubber | Toolkit Gen',
    description: 'Scrub Bearer JWTs, MySQL/Postgres URIs, user emails, and client IPs from structured JSON logs while preserving valid JSON syntax.',
    quickAnswer: 'Sanitize structured JSON application logs before pasting them into AI debuggers. Replaces nested JWTs, database URLs, emails, and client IPs with deterministic placeholders while keeping timestamps, log levels, and version fields intact.',
    patternsNote: 'Structured JSON loggers often capture request headers, user emails, and downstream DB connection errors inside string fields. Placeholders stay inside existing JSON quotes so the output remains valid JSON.',
    beforeExample: `{"version":"1.14.2","clientIp":"198.51.100.77","userEmail":"billing@acme.io","dbUrl":"mysql://u:MySqlP4ss!@10.8.1.44:3306/pay"}`,
    afterExample: `{"version":"1.14.2","clientIp":"<IP_1>","userEmail":"<EMAIL_1>","dbUrl":"<DB_URL_1>"}`,
    edgeCaseNote: 'Opaque session cookies or custom base64 blobs stored under generic field names like payload or metadata should be reviewed in the diff tab.',
    rows: [
      { field: 'authHeader (Bearer JWT)', risk: 'Active session token exposure', placeholder: '<JWT_1>', keptSafe: 'timestamp, level, service' },
      { field: 'dbUrl (mysql://...)', risk: 'Database credential leak in logs', placeholder: '<DB_URL_1>', keptSafe: '"version": "1.14.2"' },
      { field: 'clientIp & userEmail', risk: 'Customer PII in shared logs', placeholder: '<IP_1>, <EMAIL_1>', keptSafe: 'Boolean flags (retryable: false)' },
    ],
  },
];

export const ENV_SCRUBBER_PRESETS: PresetConfig[] = SPECS.map((spec) => ({
  toolId: 'env_secret_scrubber',
  preset: spec.preset,
  label: spec.label,
  name: spec.name,
  title: spec.title,
  description: spec.description,
  quickAnswer: spec.quickAnswer,
  queryParams: { preset: spec.preset },
  schemaMode: 'breadcrumb-only',
  howTo: [
    {
      name: `Inspect the ${spec.label} sample or paste your own`,
      text: `The scrubber opens preloaded with a synthetic ${spec.label} example. Replace it with your own snippet to scrub locally in memory.`,
    },
    {
      name: 'Review the Replacement Diff tab',
      text: 'Check every modified line and verify that custom tokens or internal hostnames were not missed.',
    },
    {
      name: 'Copy scrubbed text and unmask replies locally',
      text: 'Paste the scrubbed output into your AI assistant or ticket, then use the Unmask AI Reply tab to restore placeholders locally.',
    },
  ],
  faq: [],
  articleHtml: buildPresetArticle(spec),
}));
