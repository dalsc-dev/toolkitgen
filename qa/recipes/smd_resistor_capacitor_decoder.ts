export default {
  "slug": "smd_resistor_capacitor_decoder",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["camera", "canvas"],
  "steps": [
    {
      "type": "fill",
      "selector": "#smd-resistor-input",
      "value": "01C"
    }
  ],
  "output": "[data-testid='smd-resistor-output']",
  "waitMs": 400,
  "note": ""
} as const;
