export default {
  "slug": "env_secret_scrubber",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["clipboard"],
  "steps": [
    {
      "type": "click",
      "selector": "button[role='tab']:nth-of-type(2)",
      "text": "2. Replacement Diff"
    }
  ],
  "output": "[data-testid='scrub-summary']",
  "waitMs": 500,
  "note": ""
} as const;
