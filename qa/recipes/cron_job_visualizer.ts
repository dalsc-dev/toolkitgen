export default {
  "slug": "cron_job_visualizer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#c-min",
      "value": "sample 123"
    },
    {
      "type": "fill",
      "selector": "#c-hour",
      "value": "sample 123"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
