export default {
  "slug": "keyboard_chatter_detector",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"setThreshold(10)\"]",
      "text": "10ms Optical / Hall"
    }
  ],
  "output": "#stat-total",
  "waitMs": 900,
  "note": ""
} as const;
