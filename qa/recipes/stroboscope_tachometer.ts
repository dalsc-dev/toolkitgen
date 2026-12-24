export default {
  "slug": "stroboscope_tachometer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#freq-input",
      "value": "10"
    },
    {
      "type": "fill",
      "selector": "#duty-cycle",
      "value": "26"
    },
    {
      "type": "select",
      "selector": "#unit-toggle",
      "value": "hz"
    },
    {
      "type": "click",
      "selector": "#start-btn",
      "text": "Initialize Full Screen Protocol"
    }
  ],
  "output": "#main-readout",
  "waitMs": 900,
  "note": ""
} as const;
