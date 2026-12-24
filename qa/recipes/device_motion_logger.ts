export default {
  "slug": "device_motion_logger",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"loadSample()\"]",
      "text": "Run Desktop Simulation"
    }
  ],
  "output": "#graph-container",
  "waitMs": 1500,
  "note": ""
} as const;
