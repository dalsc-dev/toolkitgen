export default {
  "slug": "mic_latency_loopback",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "ACTIVATE SENSOR"
    }
  ],
  "output": "#output-latency-val",
  "waitMs": 1500,
  "note": ""
} as const;
