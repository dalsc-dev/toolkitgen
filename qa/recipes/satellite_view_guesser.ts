export default {
  "slug": "satellite_view_guesser",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"startGame()\"]",
      "text": "Start Mission"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
