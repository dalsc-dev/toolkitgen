export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export const CANONICAL_13_CATEGORIES: CategoryDefinition[] = [
  {
    id: 'audio-sound',
    slug: 'audio-sound',
    name: 'Audio / Sound',
    description: 'Acoustic and sound diagnostics for earbud seal tests, 3D HRTF audio, latency loopback, loudness metering, and hearing analysis.'
  },
  {
    id: 'display-screen',
    slug: 'display-screen',
    name: 'Display / Screen',
    description: 'Screen diagnostics for dead pixels, OLED burn-in uniformity, refresh rates, gamma calibration, WebGL LUTs, and color gamut.'
  },
  {
    id: 'hardware-diagnostics',
    slug: 'hardware-diagnostics',
    name: 'Hardware / Diagnostics',
    description: 'Hardware benchmarks for WebGPU compute, Bluetooth LE RSSI, USB-C PD, Web Serial, Gerber PCB viewing, and battery telemetry.'
  },
  {
    id: 'vision-optometry',
    slug: 'vision-optometry',
    name: 'Vision / Optometry',
    description: 'Visual screening tools for glasses PD scanning, Snellen acuity, astigmatism fan charts, Amsler grids, and PWM flicker checks.'
  },
  {
    id: 'wellness-biofeedback',
    slug: 'wellness-biofeedback',
    name: 'Wellness / Biofeedback',
    description: 'Sensor-driven physiological utilities for hand tremor stability, HRV biofeedback pacing, and clinical IV drip rate timing.'
  },
  {
    id: 'gaming-input',
    slug: 'gaming-input',
    name: 'Gaming / Input',
    description: 'Input latency and controller diagnostics for gamepad stick drift, snapback, touchpad heatmaps, mouse polling Hz, and rollover.'
  },
  {
    id: 'developer-data',
    slug: 'developer-data',
    name: 'Developer / Data',
    description: 'Local WASM and engineering utilities for SQLite, DuckDB Parquet analytics, HAR sanitization, OKLCH palettes, and LLM VRAM sizing.'
  },
  {
    id: 'crypto-security',
    slug: 'crypto-security',
    name: 'Crypto / Security',
    description: 'Local security tools for WebAuthn passkeys, AES-GCM vaults, EXIF scrubbing, WebNFC tag wiping, and offline QR airgap transfer.'
  },
  {
    id: 'productivity-utility',
    slug: 'productivity-utility',
    name: 'Productivity / Utility',
    description: 'Specialized local utilities including interactive Black-Scholes Greeks heatmaps, Google Takeout map plotting, and printer test sheets.'
  },
  {
    id: 'camera-sensor',
    slug: 'camera-sensor',
    name: 'Camera / Sensor',
    description: 'Optical and sensor tools for focal length depth of field, exposure triangles, rPPG pulse checks, magnetometer studs, and webcam FPS.'
  },
  {
    id: 'brain-cognition',
    slug: 'brain-cognition',
    name: 'Brain / Cognition',
    description: 'Interactive behavioral and UX literacy simulations exposing deceptive interface patterns in real time.'
  },
  {
    id: 'system-network',
    slug: 'system-network',
    name: 'System / Network',
    description: 'Browser networking diagnostics for peer-to-peer WebRTC file transfer, Wi-Fi stability jitter, AR signal planning, and Docker linting.'
  },
  {
    id: 'everyday-fun',
    slug: 'everyday-fun',
    name: 'Everyday / Fun',
    description: 'Interactive everyday tools for fair spin-wheel giveaways, physical on-screen watch sizing, life milestones, and local chat graphs.'
  }
];

export const CANONICAL_CATEGORIES = CANONICAL_13_CATEGORIES;

export function getCanonicalCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CANONICAL_13_CATEGORIES.find(c => c.slug === slug);
}

export function getCanonicalCategoryByName(name: string): CategoryDefinition | undefined {
  return CANONICAL_13_CATEGORIES.find(c => c.name.toLowerCase() === name.toLowerCase());
}

const LEGACY_CATEGORY_ALIASES: Record<string, string> = {
  'games & interactive': 'gaming-input',
  'input / peripherals': 'gaming-input',
  'display / graphics': 'display-screen',
  'developer / security': 'crypto-security',
  'hardware / storage': 'hardware-diagnostics',
};

export function getCanonicalCategory(rawCategory: string): CategoryDefinition {
  const normalized = (rawCategory || '').trim().toLowerCase();
  const aliasSlug = LEGACY_CATEGORY_ALIASES[normalized];
  if (aliasSlug) {
    const aliased = CANONICAL_13_CATEGORIES.find(c => c.slug === aliasSlug);
    if (aliased) return aliased;
  }
  const found = CANONICAL_13_CATEGORIES.find(c => c.name.toLowerCase() === normalized || c.slug === normalized || c.id === normalized);
  if (found) return found;
  return CANONICAL_13_CATEGORIES[8]; // Productivity / Utility
}
