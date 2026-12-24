export default {
  "slug": "mouse_dpi_deviation_analyzer",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#nominal-dpi-input",
      "value": "32025"
    },
    {
      "type": "fill",
      "selector": "#custom-distance-mm",
      "value": "505"
    },
    {
      "type": "select",
      "selector": "#reference-distance-select",
      "value": "50mm"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"setNominalDpi(400)\"]",
      "text": "400"
    }
  ],
  "output": "#arena-status-pill",
  "waitMs": 900,
  "note": ""
} as const;
