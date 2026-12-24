export default {
  "slug": "printer_test_sheet",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "click",
      "selector": "button[onclick=\"window.print()\"]",
      "text": "Execute Print Sequence"
    }
  ],
  "output": null,
  "waitMs": 900,
  "note": ""
} as const;
