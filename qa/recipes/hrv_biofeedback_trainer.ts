export default {
  "slug": "hrv_biofeedback_trainer",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"initHRV()\"]",
      "text": "Start HRV Training"
    }
  ],
  "output": "#current-bpm",
  "waitMs": 1500,
  "note": ""
} as const;
