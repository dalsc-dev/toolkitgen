export default {
  "slug": "llm_vram_calculator",
  "tier": "B",
  "status": "READY",
  "hardware": false,
  "browserApis": [],
  "steps": [
    {
      "type": "select",
      "selector": "#llm-model-select",
      "value": "custom"
    },
    {
      "type": "fill",
      "selector": "#llm-custom-b",
      "value": "70"
    },
    {
      "type": "fill",
      "selector": "#llm-custom-layers",
      "value": "80"
    },
    {
      "type": "select",
      "selector": "#llm-model-select",
      "value": "llama3_70b"
    },
    {
      "type": "click",
      "selector": "#llm-kv-fp8-btn",
      "text": "FP8 (1 Byte - Quantized)"
    }
  ],
  "output": "#llm-total-vram",
  "waitMs": 600,
  "note": ""
} as const;
