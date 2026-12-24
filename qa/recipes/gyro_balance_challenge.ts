export default {
  "slug": "gyro_balance_challenge",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"requestPermissionAndStart()\"]",
      "text": "Fill The Cup"
    }
  ],
  "output": "#sensor-status",
  "waitMs": 1500,
  "note": ""
} as const;
