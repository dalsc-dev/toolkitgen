export default {
  "slug": "nfc_data_ghost_eraser",
  "tier": "B",
  "status": "READY",
  "hardware": true,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "#btn-erase-action",
      "text": "Format &amp; Erase Tag"
    }
  ],
  "output": "#status-heading",
  "waitMs": 1500,
  "note": ""
} as const;
