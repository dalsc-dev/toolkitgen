export default {
  "slug": "prompt_template_builder",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#goal",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#role",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#format",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"buildPrompt()\"]",
      "text": "Generate Architected Prompt"
    }
  ],
  "output": "#output",
  "waitMs": 900,
  "note": ""
} as const;
