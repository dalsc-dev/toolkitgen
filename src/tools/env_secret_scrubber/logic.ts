export type SecretCategory =
  | 'PRIVATE_KEY'
  | 'AWS_KEY'
  | 'OPENAI_KEY'
  | 'ANTHROPIC_KEY'
  | 'GITHUB_TOKEN'
  | 'GOOGLE_KEY'
  | 'SLACK_TOKEN'
  | 'STRIPE_KEY'
  | 'JWT'
  | 'DB_URL'
  | 'AUTH_TOKEN'
  | 'SECRET'
  | 'EMAIL'
  | 'IP';

export interface ScrubOptions {
  scrubEmails?: boolean;
  scrubIps?: boolean;
  scrubGenericAssignments?: boolean;
  skipLoopbackIps?: boolean;
}

export interface ScrubReplacement {
  placeholder: string;
  category: SecretCategory;
  original: string;
  maskedPreview: string;
  occurrences: number;
}

export interface DiffLine {
  lineNumber: number;
  before: string;
  after: string;
  placeholders: string[];
}

export interface ScrubResult {
  scrubbed: string;
  replacements: ScrubReplacement[];
  placeholderToSecret: Map<string, string>;
  diffLines: DiffLine[];
  totalMatches: number;
}

export type ScrubberPresetId =
  | 'dotenv'
  | 'stack-trace'
  | 'kubernetes-yaml'
  | 'docker-compose'
  | 'nginx-config'
  | 'json-logs';

const DEMO_STRIPE_KEY = ['sk', 'live', '51DemoStripeKeyValue1234567890'].join('_');
const DEMO_SLACK_TOKEN = ['xoxb', '123456789012', '123456789012', 'DemoSlackSecretToken99'].join('-');

export const SCRUBBER_SAMPLES: Record<ScrubberPresetId, { label: string; sample: string }> = {
  dotenv: {
    label: '.env file',
    sample: `# Production app settings (synthetic demo values)
NODE_ENV=production
PORT=3000
OPENAI_API_KEY=sk-proj-DemoOpenAiKey1234567890abcdefghij
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
DATABASE_URL=postgres://appuser:S3cr3tPass99@10.24.8.15:5432/prod_db
STRIPE_SECRET_KEY=${DEMO_STRIPE_KEY}
SUPPORT_EMAIL=ops-alerts@acme-internal.io
# Placeholder doc value should stay untouched:
DOCS_EXAMPLE_KEY=YOUR_API_KEY_HERE`,
  },
  'stack-trace': {
    label: 'Stack trace',
    sample: `Error: ECONNREFUSED connecting to postgres://svc_worker:Tr0ub4dor99@192.168.42.18:5432/billing
    at TCPConnectWrap.afterConnect [as oncomplete] (node:net:1595:16)
Request Headers:
  Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQ4MiIsImVtYWlsIjoiYWxpY2VAYWNtZS5pbyJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c
  X-GitHub-Token: ghp_1234567890abcdef1234567890abcdef1234
Client IP: 203.0.113.45 (runtime v20.11.1, loopback 127.0.0.1)`,
  },
  'kubernetes-yaml': {
    label: 'Kubernetes YAML',
    sample: `apiVersion: v1
kind: Secret
metadata:
  name: api-credentials
  namespace: production
type: Opaque
stringData:
  DATABASE_URL: "mongodb+srv://k8s_app:M0ngoPass88@cluster0.internal.net/orders"
  ANTHROPIC_API_KEY: "sk-ant-api03-DemoAnthropicKey1234567890abcdef"
  WEBHOOK_SECRET: "whsec_98a7bc65de43fg21hi09jk87lm65no43"
  LOG_LEVEL: "info"
  REPLICA_COUNT: "3"`,
  },
  'docker-compose': {
    label: 'Docker Compose',
    sample: `services:
  api:
    image: ghcr.io/acme/api:2.4.1
    environment:
      NODE_ENV: production
      REDIS_URL: redis://default:R3disAuthPass22@10.0.4.19:6379/0
      SLACK_BOT_TOKEN: ${DEMO_SLACK_TOKEN}
      JWT_SECRET: "super_long_signing_key_9f8e7d6c5b4a"
      ADMIN_EMAIL: "devops@acme-internal.io"
    ports:
      - "127.0.0.1:8080:8080"`,
  },
  'nginx-config': {
    label: 'Nginx config',
    sample: `server {
    listen 443 ssl;
    server_name api.internal.acme.io;
    # Upstream backend
    set $upstream_host 10.14.22.9;
    proxy_set_header Authorization "Bearer sk-proj-DemoNginxProxyToken1234567890ab";
    proxy_set_header X-Api-Key "AIzaSyDemoGoogleApiKey1234567890abcdefghi";
    proxy_pass http://10.14.22.9:8080;
    # Contact: netops@acme-internal.io
}`,
  },
  'json-logs': {
    label: 'JSON logs',
    sample: `{
  "timestamp": "2026-12-25T10:15:32Z",
  "level": "error",
  "service": "checkout-api",
  "version": "1.14.2",
  "clientIp": "198.51.100.77",
  "userEmail": "billing-admin@acme-internal.io",
  "authHeader": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlIjoiYWRtaW4ifQ.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk",
  "dbUrl": "mysql://checkout:MySqlP4ssw0rd!@10.8.1.44:3306/payments",
  "retryable": false
}`,
  },
};

const PLACEHOLDER_VALUE_RE =
  /^(?:your[_-]?.*|change[_-]?me|replace[_-]?me|example[_-]?.*|dummy[_-]?.*|placeholder|todo|none|null|undefined|true|false|yes|no|dev|development|staging|production|prod|test|debug|info|warn|error|\$\{[^}]+\}|\$[A-Z0-9_]+|<[A-Z0-9_]+>|\*{3,}|x{4,})$/i;

const SENSITIVE_KEY_RE =
  /(?:^|[_-])(?:secret|token|password|passwd|pwd|api[_-]?key|apikey|private[_-]?key|access[_-]?key|client[_-]?secret|auth[_-]?key|signing[_-]?key|encryption[_-]?key|master[_-]?key|webhook[_-]?secret|cookie[_-]?secret|session[_-]?secret|dsn|connection[_-]?string|bearer)$/i;

const LOOPBACK_OR_UNSPECIFIED_IPS = new Set([
  '127.0.0.1',
  '0.0.0.0',
  '255.255.255.255',
  '::1',
  '::',
]);

function maskPreview(secret: string): string {
  const clean = secret.replace(/\s+/g, ' ').trim();
  if (clean.length <= 8) return '****';
  if (clean.length <= 16) return `${clean.slice(0, 3)}...${clean.slice(-3)}`;
  return `${clean.slice(0, 6)}...${clean.slice(-4)}`;
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.split('.');
  if (parts.length !== 4) return false;
  return parts.every((p) => {
    if (!/^\d{1,3}$/.test(p)) return false;
    if (p.length > 1 && p.startsWith('0')) return false;
    const n = Number(p);
    return n >= 0 && n <= 255;
  });
}

function isLikelyPlaceholderValue(val: string): boolean {
  const trimmed = val.trim();
  if (trimmed.length < 6) return true;
  if (PLACEHOLDER_VALUE_RE.test(trimmed)) return true;
  if (/^\$\{[A-Za-z0-9_.:-]+\}?$/.test(trimmed)) return true;
  // Already replaced placeholder
  if (/^<[A-Z_]+_\d+>$/.test(trimmed)) return true;
  return false;
}

interface PatternRule {
  category: SecretCategory;
  regex: RegExp;
  groupIndex?: number;
  validate?: (matchText: string, fullText: string, offset: number) => boolean;
}

function buildRules(opts: Required<ScrubOptions>): PatternRule[] {
  const rules: PatternRule[] = [
    // PEM private key blocks
    {
      category: 'PRIVATE_KEY',
      regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    },
    // Database / broker URLs with embedded credentials
    {
      category: 'DB_URL',
      regex: /\b(?:postgres(?:ql)?|mysql|mariadb|mongodb(?:\+srv)?|redis|rediss|amqp|amqps):\/\/[^\s'"`,;)}\]]+:[^\s'"`,;)}\]]+@[^\s'"`,;)}\]]+/gi,
    },
    // JWTs (3 dot-separated base64url segments starting with eyJ)
    {
      category: 'JWT',
      regex: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    },
    // Anthropic keys
    {
      category: 'ANTHROPIC_KEY',
      regex: /\bsk-ant-[A-Za-z0-9_-]{16,}\b/g,
    },
    // Stripe keys (must come before generic OpenAI sk- rule)
    {
      category: 'STRIPE_KEY',
      regex: /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,}\b/g,
    },
    // OpenAI keys
    {
      category: 'OPENAI_KEY',
      regex: /\bsk-(?:proj-|svcacct-|admin-)?[A-Za-z0-9_-]{20,}\b/g,
    },
    // AWS Access Key IDs
    {
      category: 'AWS_KEY',
      regex: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/g,
    },
    // GitHub tokens
    {
      category: 'GITHUB_TOKEN',
      regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/g,
    },
    // Google API keys
    {
      category: 'GOOGLE_KEY',
      regex: /\bAIza[0-9A-Za-z_-]{30,45}\b/g,
    },
    // Slack tokens
    {
      category: 'SLACK_TOKEN',
      regex: /\bxox[baprs]-[0-9A-Za-z-]{10,}\b/g,
    },
    // Authorization Bearer / Basic token values (when not already replaced by JWT/API key)
    {
      category: 'AUTH_TOKEN',
      regex: /\b(?:Bearer|Basic)\s+([A-Za-z0-9._~+/=-]{16,})\b/g,
      groupIndex: 1,
      validate: (val) => !/^<[A-Z_]+_\d+>$/.test(val),
    },
  ];

  if (opts.scrubGenericAssignments) {
    // Key=Value or Key: Value (env, YAML, JSON) where key name indicates a secret
    rules.push({
      category: 'SECRET',
      regex: /(["']?)([A-Za-z_][A-Za-z0-9_.-]*)\1\s*[:=]\s*(["']?)([^\s"'`,;)}\]#]+)\3/g,
      groupIndex: 4,
      validate: (val, fullText, offset) => {
        // Re-extract key from the slice at offset
        const slice = fullText.slice(offset, offset + 200);
        const m = slice.match(/^(["']?)([A-Za-z_][A-Za-z0-9_.-]*)\1\s*[:=]/);
        if (!m) return false;
        const key = m[2];
        if (!SENSITIVE_KEY_RE.test(key)) return false;
        if (isLikelyPlaceholderValue(val)) return false;
        return true;
      },
    });
  }

  if (opts.scrubEmails) {
    rules.push({
      category: 'EMAIL',
      regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    });
  }

  if (opts.scrubIps) {
    rules.push({
      category: 'IP',
      regex: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g,
      validate: (val, fullText, offset) => {
        if (!isValidIpv4(val)) return false;
        if (opts.skipLoopbackIps && LOOPBACK_OR_UNSPECIFIED_IPS.has(val)) return false;
        // Avoid version strings like v1.2.3.4 or "version": "1.2.3.4"
        const before = fullText.slice(Math.max(0, offset - 20), offset);
        if (/(?:v|version["']?\s*[:=]\s*["']?)$/i.test(before)) return false;
        return true;
      },
    });
  }

  return rules;
}

export function scrubText(input: string, options: ScrubOptions = {}): ScrubResult {
  const opts: Required<ScrubOptions> = {
    scrubEmails: options.scrubEmails ?? true,
    scrubIps: options.scrubIps ?? true,
    scrubGenericAssignments: options.scrubGenericAssignments ?? true,
    skipLoopbackIps: options.skipLoopbackIps ?? true,
  };

  if (!input) {
    return {
      scrubbed: '',
      replacements: [],
      placeholderToSecret: new Map(),
      diffLines: [],
      totalMatches: 0,
    };
  }

  const secretToPlaceholder = new Map<string, string>();
  const placeholderToSecret = new Map<string, string>();
  const placeholderMeta = new Map<string, ScrubReplacement>();
  const categoryCounters = new Map<SecretCategory, number>();

  function getOrCreatePlaceholder(secret: string, category: SecretCategory): string {
    const existing = secretToPlaceholder.get(secret);
    if (existing) {
      const meta = placeholderMeta.get(existing)!;
      meta.occurrences += 1;
      return existing;
    }
    const nextNum = (categoryCounters.get(category) ?? 0) + 1;
    categoryCounters.set(category, nextNum);
    const placeholder = `<${category}_${nextNum}>`;
    secretToPlaceholder.set(secret, placeholder);
    placeholderToSecret.set(placeholder, secret);
    placeholderMeta.set(placeholder, {
      placeholder,
      category,
      original: secret,
      maskedPreview: maskPreview(secret),
      occurrences: 1,
    });
    return placeholder;
  }

  let current = input;
  const rules = buildRules(opts);

  for (const rule of rules) {
    current = current.replace(rule.regex, (...args) => {
      const fullMatch: string = args[0];
      const offset: number = args[args.length - 2];
      const fullStr: string = args[args.length - 1];

      if (rule.groupIndex !== undefined) {
        const targetVal: string = args[rule.groupIndex];
        if (!targetVal || /^<[A-Z_]+_\d+>$/.test(targetVal)) return fullMatch;
        if (rule.validate && !rule.validate(targetVal, fullStr, offset)) {
          return fullMatch;
        }
        const placeholder = getOrCreatePlaceholder(targetVal, rule.category);
        // Replace only the last occurrence of targetVal in fullMatch (the value portion)
        const idx = fullMatch.lastIndexOf(targetVal);
        if (idx === -1) return fullMatch;
        return fullMatch.slice(0, idx) + placeholder + fullMatch.slice(idx + targetVal.length);
      }

      if (/^<[A-Z_]+_\d+>$/.test(fullMatch)) return fullMatch;
      if (rule.validate && !rule.validate(fullMatch, fullStr, offset)) {
        return fullMatch;
      }
      return getOrCreatePlaceholder(fullMatch, rule.category);
    });
  }

  // Build line-by-line diff
  const beforeLines = input.split('\n');
  const afterLines = current.split('\n');
  const diffLines: DiffLine[] = [];
  const maxLines = Math.max(beforeLines.length, afterLines.length);

  for (let i = 0; i < maxLines; i++) {
    const b = beforeLines[i] ?? '';
    const a = afterLines[i] ?? '';
    if (b !== a) {
      const placeholders = Array.from(a.matchAll(/<[A-Z_]+_\d+>/g)).map((m) => m[0]);
      diffLines.push({
        lineNumber: i + 1,
        before: b,
        after: a,
        placeholders: Array.from(new Set(placeholders)),
      });
    }
  }

  const replacements = Array.from(placeholderMeta.values());
  const totalMatches = replacements.reduce((sum, r) => sum + r.occurrences, 0);

  return {
    scrubbed: current,
    replacements,
    placeholderToSecret,
    diffLines,
    totalMatches,
  };
}

export function unmaskText(
  reply: string,
  placeholderToSecret: Map<string, string>
): { unmasked: string; restoredCount: number } {
  if (!reply || placeholderToSecret.size === 0) {
    return { unmasked: reply, restoredCount: 0 };
  }
  let restoredCount = 0;
  const unmasked = reply.replace(/<[A-Z_]+_\d+>/g, (token) => {
    const secret = placeholderToSecret.get(token);
    if (secret !== undefined) {
      restoredCount += 1;
      return secret;
    }
    return token;
  });
  return { unmasked, restoredCount };
}
