/**
 * Voluntary Support Configuration
 * Single source of truth for Buy Me a Coffee (primary) and optional PayPal fallback.
 * Zero external payment SDKs, widgets, or scripts are loaded.
 */

export const BUYMEACOFFEE_URL = 'https://buymeacoffee.com/dalsc';
export const SUPPORT_URL = BUYMEACOFFEE_URL;
export const PAYPAL_BASE_HANDLE = 'dalscx';
export const PAYPAL_SUPPORT_URL = 'https://paypal.me/dalscx';

/** Single boolean flag controlling visibility of the secondary PayPal fallback link. */
export const SHOW_PAYPAL_FALLBACK = true;

export const SUPPORT_COPY =
  'Free to use. If it helped, you can support it with a coffee.';

/**
 * Tier A & B tool slugs eligible for the post-result <SupportBox /> card.
 * Acute emergency / seizure tools are excluded from the post-result slot and
 * receive only the post-FAQ / footer support link.
 */
export const TIER_AB_TOOL_IDS = new Set([
  // Tier A
  'pupillary_distance_cam',
  'visual_acuity_snellen',
  'astigmatism_fan_chart',
  'oled_burnin_protector',
  'flicker_fusion_threshold',
  'ble_rssi_meter',
  'haptic_rhythm_designer',
  'gamepad_snapback_diagnostic',
  'dark_pattern_simulator',
  'spatial_audio_seal_tester',
  'hrtf_spatial_audio_profiler',
  'touchpad_gesture_heatmap',
  'life_stats_dashboard',
  'mandi_chest_lucky_picker',
  'oled_burn_in_fixer',
  'sensor_dust_visualizer',
  'gpu_thermal_throttling_test',
  'focal_length_sim',
  'mic_latency_loopback',
  'invisible_watermark_steno',
  'wrist_watch_visualizer',
  'nfc_data_ghost_eraser',
  'webcam_heart_rate_ppg',
  // Tier B
  'monitor_refresh_tester',
  'lufs_loudness_meter',
  'audio_latency_loopback',
  'offline_qr_airgap',
  'pwm_flicker_eye_health_scanner',
  'display_color_gamut_visualizer',
  'lut_previewer_webgl',
  'monitor_backlight_bleed',
  'webgpu_vram_thermal_check',
  'keyboard_latency_test',
  'monitor_gamma_calibrator',
  'google_takeout_visualizer',
  'usb_c_pd_negotiator_sniffer',
  'ig_follower_insights',
  'hearing_age_test',
  'mouse_polling_rate_hz',
  'wifi_speed_stability',
  'battery_discharge_monitor',
  'device_motion_logger',
  'amsler_grid_macular',
  'color_blindness_sim',
  'contrast_sensitivity_function',
  'duochrome_vision_balance',
  'eye_dominance_test',
  'near_vision_jaeger_chart',
  'ppi_viewing_distance_calc',
  'hearing_audiogram_test',
  'tinnitus_frequency_matcher',
  'stroboscope_tachometer',
  'dead_pixel_check',
  'dead_pixel_strobe',
  'magnetometer_metal_find',
  'sqlite_wasm_explorer',
  'docker_compose_linter',
  'airdrop_web_universal',
  'aes_gcm_vault_local',
  'exif_scrubber_local',
  'env_secret_scrubber',
  'mcp_config_converter',
]);

/**
 * Interactive hardware/fullscreen/sensor tools excluded from post-result
 * support prompts (fullscreen, touch, mouse, mic, or camera workflows).
 */
export const INTERACTIVE_SENSOR_EXCLUDED_TOOL_IDS = new Set([
  'pupillary_distance_cam',
  'visual_acuity_snellen',
  'astigmatism_fan_chart',
  'oled_burnin_protector',
  'flicker_fusion_threshold',
  'spatial_audio_seal_tester',
  'hrtf_spatial_audio_profiler',
  'touchpad_gesture_heatmap',
  'oled_burn_in_fixer',
  'sensor_dust_visualizer',
  'mic_latency_loopback',
  'webcam_heart_rate_ppg',
  'monitor_refresh_tester',
  'lufs_loudness_meter',
  'audio_latency_loopback',
  'pwm_flicker_eye_health_scanner',
  'display_color_gamut_visualizer',
  'monitor_backlight_bleed',
  'keyboard_latency_test',
  'monitor_gamma_calibrator',
  'hearing_age_test',
  'mouse_polling_rate_hz',
  'amsler_grid_macular',
  'hearing_audiogram_test',
  'tinnitus_frequency_matcher',
  'stroboscope_tachometer',
  'dead_pixel_check',
  'dead_pixel_strobe',
  'camera_dead_pixel_test',
  'speaker_water_eject_test',
  'mic_spectrum_analyzer',
  'smd_resistor_capacitor_decoder',
  'touchscreen_deadzone_ghost_test',
  'bluetooth_audio_latency_test',
  'gamepad_drift_circularity_tester',
  'earphone_iem_diagnostic_suite',
  'hall_effect_socd_tester',
]);

/** Wave-1 tools that use the strict gated post-result inline support prompt. */
export const GATED_POST_RESULT_TOOL_IDS = new Set([
  'env_secret_scrubber',
  'mcp_config_converter',
]);

/** Acute emergency or seizure tools excluded from post-result support prompts. */
export const EXCLUDED_POST_RESULT_TOOL_IDS = new Set([
  'cpr_metronome_bpm',
  'iv_drip_rate_tapper',
  'seizure_flash_check',
]);

export const SUPPORT_CONFIG = {
  supportUrl: SUPPORT_URL,
  buyMeACoffeeUrl: BUYMEACOFFEE_URL,
  paypalUrl: PAYPAL_SUPPORT_URL,
  showPayPalFallback: SHOW_PAYPAL_FALLBACK,
  primaryLabel: 'Buy me a coffee',
  secondaryLabel: 'or support via PayPal',
  copy: SUPPORT_COPY,
  excludedToolIds: Array.from(EXCLUDED_POST_RESULT_TOOL_IDS),
};

export function isPostResultSupportAllowed(toolId: string): boolean {
  if (!toolId) return false;
  if (EXCLUDED_POST_RESULT_TOOL_IDS.has(toolId)) return false;
  if (INTERACTIVE_SENSOR_EXCLUDED_TOOL_IDS.has(toolId)) return false;
  return TIER_AB_TOOL_IDS.has(toolId);
}

export function isGatedPostResultTool(toolId: string): boolean {
  return GATED_POST_RESULT_TOOL_IDS.has(toolId);
}

export function isSupportCalloutAllowed(toolId: string): boolean {
  if (!toolId) return false;
  return !EXCLUDED_POST_RESULT_TOOL_IDS.has(toolId);
}
