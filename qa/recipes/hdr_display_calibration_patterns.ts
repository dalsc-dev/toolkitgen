export default {
  "slug": "hdr_display_calibration_patterns",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#hdr-pattern-select",
      "value": "oled5"
    }
  ],
  "output": "#hdr-canvas-box",
  "waitMs": 900,
  "note": ""
} as const;
