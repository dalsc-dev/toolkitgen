import { describe, it, expect } from 'vitest';
import {
  BUYMEACOFFEE_URL,
  PAYPAL_SUPPORT_URL,
  SHOW_PAYPAL_FALLBACK,
  SUPPORT_COPY,
  SUPPORT_CONFIG,
  isPostResultSupportAllowed,
  isSupportCalloutAllowed,
} from './support';

describe('Support Configuration & Rules', () => {
  it('points primary support link to Buy Me a Coffee with PayPal fallback flag enabled', () => {
    expect(BUYMEACOFFEE_URL).toBe('https://buymeacoffee.com/dalsc');
    expect(PAYPAL_SUPPORT_URL).toBe('https://paypal.me/dalscx');
    expect(SHOW_PAYPAL_FALLBACK).toBe(true);
    expect(SUPPORT_COPY).toBe('Free to use. If it helped, you can support it with a coffee.');
  });

  it('never mentions ads or high-pressure wording in SupportBox copy', () => {
    expect(SUPPORT_COPY.toLowerCase()).not.toContain('ad');
    expect(SUPPORT_CONFIG.primaryLabel).toBe('Buy me a coffee');
    expect(SUPPORT_CONFIG.secondaryLabel).toBe('or support via PayPal');
  });

  it('allows post-result SupportBox on eligible non-sensor tools and excludes acute and sensor/fullscreen tools', () => {
    expect(isPostResultSupportAllowed('env_secret_scrubber')).toBe(true);
    expect(isPostResultSupportAllowed('mcp_config_converter')).toBe(true);
    expect(isPostResultSupportAllowed('docker_compose_linter')).toBe(true);
    expect(isPostResultSupportAllowed('pupillary_distance_cam')).toBe(false);
    expect(isPostResultSupportAllowed('oled_burnin_protector')).toBe(false);
    expect(isPostResultSupportAllowed('mouse_polling_rate_hz')).toBe(false);
    expect(isPostResultSupportAllowed('cpr_metronome_bpm')).toBe(false);
    expect(isPostResultSupportAllowed('seizure_flash_check')).toBe(false);
    expect(isPostResultSupportAllowed('iv_drip_rate_tapper')).toBe(false);
  });

  it('preserves emergency exclusion helper', () => {
    expect(isSupportCalloutAllowed('cpr_metronome_bpm')).toBe(false);
    expect(isSupportCalloutAllowed('seizure_flash_check')).toBe(false);
    expect(isSupportCalloutAllowed('pupillary_distance_cam')).toBe(true);
  });
});
