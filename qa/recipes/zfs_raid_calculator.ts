export default {
  "slug": "zfs_raid_calculator",
  "tier": "C",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "fill",
      "selector": "#zfs-disk-count",
      "value": "31"
    },
    {
      "type": "select",
      "selector": "#zfs-disk-size",
      "value": "8"
    }
  ],
  "output": "#zfs-copy-summary",
  "waitMs": 900,
  "note": ""
} as const;
