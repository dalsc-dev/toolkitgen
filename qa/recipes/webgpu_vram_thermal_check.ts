export default {
  "slug": "webgpu_vram_thermal_check",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#load-slider",
      "value": "51"
    }
  ],
  "output": "#gpu-canvas",
  "waitMs": 1500,
  "note": ""
} as const;
