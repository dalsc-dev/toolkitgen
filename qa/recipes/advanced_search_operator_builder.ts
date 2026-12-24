export default {
  "slug": "advanced_search_operator_builder",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#input-keywords",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#input-site",
      "value": "sample 123"
    },
    {
      "type": "click",
      "selector": "#launch-google-btn",
      "text": "Search Google"
    }
  ],
  "output": "#query-preview",
  "waitMs": 900,
  "note": ""
} as const;
