export default {
  "slug": "focal_length_sim",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#dof-focal",
      "value": "206"
    },
    {
      "type": "fill",
      "selector": "#dof-aperture",
      "value": "10"
    },
    {
      "type": "select",
      "selector": "#dof-sensor",
      "value": "ff"
    },
    {
      "type": "click",
      "selector": "#dof-unit-m",
      "text": "Meters"
    }
  ],
  "output": "#dof-hud-total",
  "waitMs": 900,
  "note": ""
} as const;
