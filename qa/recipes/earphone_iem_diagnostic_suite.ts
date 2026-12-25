export default {
  "slug": "earphone_iem_diagnostic_suite",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["webaudio", "canvas"],
  "steps": [
    {
      "type": "click",
      "selector": "button[role='tab']:nth-of-type(5)",
      "text": "5. 20Hz-20kHz Sweep"
    },
    {
      "type": "click",
      "selector": "#btn-iem-mark-issue",
      "text": "Mark Issue"
    }
  ],
  "output": "[data-testid='iem-marked-list']",
  "waitMs": 400,
  "note": ""
} as const;
