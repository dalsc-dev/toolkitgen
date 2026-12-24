export default {
  "slug": "voice_controlled_platformer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#sensitivity",
      "value": "55"
    },
    {
      "type": "click",
      "selector": "button[onclick=\"startGame()\"]",
      "text": "Allow Access &amp; Play"
    }
  ],
  "output": "#final-score",
  "waitMs": 1500,
  "note": ""
} as const;
