export default {
  "slug": "battery_discharge_monitor",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Initialize Telemetry Log"
    }
  ],
  "output": "#live-level",
  "waitMs": 900,
  "note": ""
} as const;
