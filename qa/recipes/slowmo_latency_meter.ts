export default {
  "slug": "slowmo_latency_meter",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#sm-fps-select",
      "value": "240"
    },
    {
      "type": "file",
      "selector": "#sm-file-input",
      "accept": "video/mp4,video/quicktime,video/webm"
    },
    {
      "type": "click",
      "selector": "#sm-play-pause-btn",
      "text": "Play / Pause"
    }
  ],
  "output": "#sm-total-latency-val",
  "waitMs": 2500,
  "note": ""
} as const;
