export default {
  "slug": "latex_equation_editor",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#latex-input",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"insertCmd(\"]",
      "text": "$\\frac{a}{b}$"
    }
  ],
  "output": "#math-preview",
  "waitMs": 900,
  "note": ""
} as const;
