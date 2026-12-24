export default {
  "slug": "ssd_speed_benchmark",
  "tier": "A",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-run-benchmark",
      "text": "Run Benchmark"
    }
  ],
  "output": "#graph-rate-label",
  "waitMs": 900,
  "note": ""
} as const;
