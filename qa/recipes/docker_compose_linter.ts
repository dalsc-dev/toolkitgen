export default {
  "slug": "docker_compose_linter",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button:has-text(\"Re-Validate\")",
      "text": "Re-Validate"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
