export default {
  "slug": "hrtf_spatial_audio_profiler",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-start",
      "text": "Start Face Scan"
    }
  ],
  "output": "#profile-generated",
  "waitMs": 1500,
  "note": ""
} as const;
