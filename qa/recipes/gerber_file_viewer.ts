export default {
  "slug": "gerber_file_viewer",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "file",
      "selector": "#file-input",
      "accept": ".gbr,.pho,.ger,.top,.bot"
    }
  ],
  "output": "#pcb-canvas",
  "waitMs": 2500,
  "note": ""
} as const;
