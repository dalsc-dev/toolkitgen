export default {
  "slug": "webgpu_compute_flops_benchmark",
  "tier": "A",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#workload-profile",
      "value": "sustained-thermal"
    },
    {
      "type": "click",
      "selector": "#start-bench-btn",
      "text": "Start Benchmark"
    }
  ],
  "output": "#webgpu-status-icon",
  "waitMs": 1500,
  "note": ""
} as const;
