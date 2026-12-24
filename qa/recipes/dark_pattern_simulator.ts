export default {
  "slug": "dark_pattern_simulator",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"location.reload()\"]",
      "text": "Play Again"
    }
  ],
  "output": "#level-indicator",
  "waitMs": 900,
  "note": ""
} as const;
