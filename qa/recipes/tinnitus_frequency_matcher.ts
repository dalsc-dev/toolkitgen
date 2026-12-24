export default {
  "slug": "tinnitus_frequency_matcher",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#freq-slider",
      "value": "7050"
    },
    {
      "type": "fill",
      "selector": "#vol-slider",
      "value": "0"
    },
    {
      "type": "click",
      "selector": "#play-btn",
      "text": "Initialize Signal"
    }
  ],
  "output": "#match-result",
  "waitMs": 900,
  "note": ""
} as const;
