import { describe, expect, it } from 'vitest';
import { scrubText, unmaskText, SCRUBBER_SAMPLES } from './logic';

describe('env_secret_scrubber logic', () => {
  it('scrubs common API keys, JWTs, DB URLs, PEM blocks, emails, and IPs deterministically', () => {
    const input = [
      'OPENAI_API_KEY=sk-proj-DemoOpenAiKey1234567890abcdefghij',
      'OPENAI_API_KEY_BACKUP=sk-proj-DemoOpenAiKey1234567890abcdefghij',
      'ANTHROPIC_API_KEY=sk-ant-api03-DemoAnthropicKey1234567890abcdef',
      'AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE',
      'GITHUB_TOKEN=ghp_1234567890abcdef1234567890abcdef1234',
      'GOOGLE_API_KEY=AIzaSyDemoGoogleApiKey1234567890abcdefghi',
      'SLACK_TOKEN=' + ['xoxb', '123456789012', '123456789012', 'DemoSlackSecretToken99'].join('-'),
      'STRIPE_SECRET_KEY=' + ['sk', 'live', '51DemoStripeKeyValue1234567890'].join('_'),
      'JWT=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
      'DATABASE_URL=postgres://user:MyP4ssword!@10.24.8.15:5432/prod',
      'ADMIN_EMAIL=ops@acme-internal.io',
      'CLIENT_IP=203.0.113.45',
    ].join('\n');

    const res = scrubText(input);

    // Deterministic reuse of same OpenAI key
    expect(res.scrubbed).toContain('OPENAI_API_KEY=<OPENAI_KEY_1>');
    expect(res.scrubbed).toContain('OPENAI_API_KEY_BACKUP=<OPENAI_KEY_1>');
    expect(res.scrubbed).toContain('ANTHROPIC_API_KEY=<ANTHROPIC_KEY_1>');
    expect(res.scrubbed).toContain('AWS_ACCESS_KEY_ID=<AWS_KEY_1>');
    expect(res.scrubbed).toContain('GITHUB_TOKEN=<GITHUB_TOKEN_1>');
    expect(res.scrubbed).toContain('GOOGLE_API_KEY=<GOOGLE_KEY_1>');
    expect(res.scrubbed).toContain('SLACK_TOKEN=<SLACK_TOKEN_1>');
    expect(res.scrubbed).toContain('STRIPE_SECRET_KEY=<STRIPE_KEY_1>');
    expect(res.scrubbed).toContain('JWT=<JWT_1>');
    expect(res.scrubbed).toContain('DATABASE_URL=<DB_URL_1>');
    expect(res.scrubbed).toContain('ADMIN_EMAIL=<EMAIL_1>');
    expect(res.scrubbed).toContain('CLIENT_IP=<IP_1>');

    // No raw secrets remain
    expect(res.scrubbed).not.toContain('sk-proj-DemoOpenAiKey');
    expect(res.scrubbed).not.toContain('AKIAIOSFODNN7EXAMPLE');
    expect(res.scrubbed).not.toContain('MyP4ssword!');
    expect(res.scrubbed).not.toContain('ops@acme-internal.io');

    // Diff lines recorded
    expect(res.diffLines.length).toBe(12);
    const openAiEntry = res.replacements.find((r) => r.placeholder === '<OPENAI_KEY_1>');
    expect(openAiEntry?.occurrences).toBe(2);
  });

  it('scrubs multiline PEM private keys', () => {
    const pem = [
      '-----BEGIN RSA PRIVATE KEY-----',
      'MIIEowIBAAKCAQEA0Z3VS5JJcds3xfn/ygWyF8PbnGy0AHB7M',
      '-----END RSA PRIVATE KEY-----',
    ].join('\n');
    const res = scrubText(`KEY="\n${pem}\n"`);
    expect(res.scrubbed).toContain('<PRIVATE_KEY_1>');
    expect(res.scrubbed).not.toContain('MIIEowIBAAKCAQEA');
  });

  it('unmasks an AI reply accurately using the in-memory map', () => {
    const input = 'DATABASE_URL=postgres://admin:TopSecret42@10.0.1.9:5432/app\nAWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE';
    const res = scrubText(input);
    const aiReply = 'Update your pool config for <DB_URL_1> and rotate <AWS_KEY_1> in IAM.';
    const unmasked = unmaskText(aiReply, res.placeholderToSecret);
    expect(unmasked.restoredCount).toBe(2);
    expect(unmasked.unmasked).toBe(
      'Update your pool config for postgres://admin:TopSecret42@10.0.1.9:5432/app and rotate AKIAIOSFODNN7EXAMPLE in IAM.'
    );
  });

  it('avoids false positives on non-secret config values, placeholders, semver, and loopback IPs', () => {
    const safeInput = [
      'NODE_ENV=production',
      'PORT=5432',
      'LOG_LEVEL=debug',
      'APP_NAME=toolkitgen',
      'API_KEY=YOUR_API_KEY_HERE',
      'WEBHOOK_SECRET=${VAULT_WEBHOOK_SECRET}',
      'AUTH_TOKEN=CHANGE_ME',
      'DOCS_URL=https://docs.example.com/v2.4.1/getting-started',
      'version: "1.2.3.4"',
      'BIND_HOST=127.0.0.1',
      'LISTEN_ADDR=0.0.0.0',
      'ENABLE_CACHE=true',
    ].join('\n');

    const res = scrubText(safeInput);
    expect(res.totalMatches).toBe(0);
    expect(res.scrubbed).toBe(safeInput);
    expect(res.diffLines).toHaveLength(0);
  });

  it('respects option toggles for emails and IPs', () => {
    const input = 'ADMIN_EMAIL=ops@acme.io\nHOST_IP=203.0.113.10';
    const res = scrubText(input, { scrubEmails: false, scrubIps: false });
    expect(res.totalMatches).toBe(0);
    expect(res.scrubbed).toBe(input);
  });

  it('scrubs every built-in preset sample cleanly without leaving raw demo keys', () => {
    for (const [, preset] of Object.entries(SCRUBBER_SAMPLES)) {
      const res = scrubText(preset.sample);
      expect(res.totalMatches).toBeGreaterThan(0);
      expect(res.diffLines.length).toBeGreaterThan(0);
      expect(res.scrubbed).not.toContain('S3cr3tPass99');
      expect(res.scrubbed).not.toContain('Tr0ub4dor99');
      expect(res.scrubbed).not.toContain('M0ngoPass88');
      expect(res.scrubbed).not.toContain('R3disAuthPass22');
    }
  });
});
