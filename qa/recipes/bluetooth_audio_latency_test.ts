export default {
  "slug": "bluetooth_audio_latency_test",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": ["webaudio", "canvas"],
  "steps": [
    {
      "type": "fill",
      "selector": "#bt-offset-slider",
      "value": "185"
    }
  ],
  "output": "[data-testid='bt-latency-verdict']",
  "waitMs": 400,
  "note": ""
} as const;
