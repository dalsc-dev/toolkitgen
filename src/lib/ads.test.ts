import { describe, it, expect } from 'vitest';
import {
  ALLOWED_AD_HOSTNAMES,
  EXCLUDED_AD_TOOL_IDS,
  MAX_MANUAL_AD_SLOTS,
  getAdExperimentVariant,
  getMaxManualAdSlots,
  isAdExcludedPath,
  isAllowedAdHostname,
  resolveSlot,
} from './ads';

describe('AdSense policy safety guardrails', () => {
  it('allows AdSense strictly on production toolkitgen.com hostnames only', () => {
    for (const host of ALLOWED_AD_HOSTNAMES) {
      expect(isAllowedAdHostname(host)).toBe(true);
    }
    expect(isAllowedAdHostname('TOOLKITGEN.COM')).toBe(true);

    const blockedHosts = [
      '',
      ['local', 'host'].join(''),
      '127.0.0.1',
      '10.0.0.5',
      'toolkitgen.web.app',
      'toolkitgen.pages.dev',
      'toolkitgen.workers.dev',
      'preview.run.app',
      'aistudio.google.com',
      'evil-toolkitgen.com',
      'toolkitgen.com.evil.org',
    ];
    for (const host of blockedHosts) {
      expect(isAllowedAdHostname(host)).toBe(false);
    }
  });

  it('enforces zero ads on excluded paths, hubs, categories, arcade, and safety tools', () => {
    const excluded = [
      '/404',
      '/404.html',
      '/sitemap',
      '/support',
      '/privacy',
      '/terms',
      '/tool',
      '/hubs',
      '/hubs/gaming',
      '/arcade',
      '/arcade/reaction',
      '/category',
      '/category/vision-health',
      '/tool/seizure_flash_check',
      '/tool/cpr_metronome_bpm',
      '/tool/iv_drip_rate_tapper',
    ];

    for (const path of excluded) {
      expect(isAdExcludedPath(path)).toBe(true);
      expect(getMaxManualAdSlots(path, 1500, false)).toBe(0);
    }

    for (const id of EXCLUDED_AD_TOOL_IDS) {
      expect(getMaxManualAdSlots(`/tool/${id}`, 2000, false)).toBe(0);
    }
  });

  it('enforces thin-content (<300 words), noindex, and hard max-3 manual slot caps', () => {
    expect(getMaxManualAdSlots('/tool/visual_acuity_snellen', 299, false)).toBe(0);
    expect(getMaxManualAdSlots('/tool/visual_acuity_snellen', 1200, true)).toBe(0);
    expect(getMaxManualAdSlots('/tool/visual_acuity_snellen', 350, false)).toBe(1);
    expect(getMaxManualAdSlots('/tool/visual_acuity_snellen', 600, false)).toBe(3);
    expect(getMaxManualAdSlots('/tool/visual_acuity_snellen', 4000, false)).toBeLessThanOrEqual(
      MAX_MANUAL_AD_SLOTS,
    );

    expect(getMaxManualAdSlots('/guide/options-theta-decay-greeks', 250, false)).toBe(0);
    expect(getMaxManualAdSlots('/guide/options-theta-decay-greeks', 450, false)).toBe(1);
    expect(getMaxManualAdSlots('/guide/options-theta-decay-greeks', 650, false)).toBe(2);
    expect(getMaxManualAdSlots('/guide/options-theta-decay-greeks', 950, false)).toBe(3);
  });

  it('assigns deterministic, balanced A/B variants across tool slugs', () => {
    const sampleSlugs = [
      'visual_acuity_snellen',
      'pupillary_distance_cam',
      'astigmatism_fan_chart',
      'blue_light_visualizer',
      'hearing_age_test',
      'hearing_audiogram_test',
      'tinnitus_frequency_matcher',
      'spatial_audio_seal_tester',
      'monitor_refresh_tester',
      'oled_burnin_protector',
      'dead_pixel_check',
      'zfs_raid_calculator',
      'sqlite_wasm_explorer',
      'docker_compose_linter',
      'gamepad_drift_visualizer',
      'mouse_polling_rate_hz',
      'keyboard_latency_test',
      'ble_rssi_meter',
      'focal_length_sim',
      'color_blindness_sim',
    ];

    let countA = 0;
    let countB = 0;
    for (const slug of sampleSlugs) {
      const first = getAdExperimentVariant(slug);
      const second = getAdExperimentVariant(slug);
      expect(first).toBe(second);
      expect(['A', 'B']).toContain(first);
      if (first === 'A') countA++;
      else countB++;
    }
    expect(countA).toBeGreaterThanOrEqual(5);
    expect(countB).toBeGreaterThanOrEqual(5);
  });

  it('resolves valid numeric publisher slot IDs', () => {
    expect(resolveSlot('toolMidBanner')?.slotId).toMatch(/^\d+$/);
    expect(resolveSlot('in-article-1')).toBeUndefined();
    expect(resolveSlot('tool-mid-banner')?.slotId).toBe('4383065349');
    expect(resolveSlot('inArticle1')?.layout).toBe('in-article');
    expect(resolveSlot('toolBottomBanner')?.format).toBe('autorelaxed');
  });
});
