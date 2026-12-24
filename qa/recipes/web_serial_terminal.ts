export default {
  "slug": "web_serial_terminal",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#cmd-input",
      "value": "sample 123"
    },
    {
      "type": "select",
      "selector": "#baudrate",
      "value": "115200"
    },
    {
      "type": "click",
      "selector": "#autoscroll-btn",
      "text": "SCROLL: ON"
    }
  ],
  "output": "#baudrate",
  "waitMs": 1500,
  "note": ""
} as const;
