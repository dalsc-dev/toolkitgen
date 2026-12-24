# ToolkitGen QA, UI/UX, Accessibility & AdSense-Safety Changelog

Date: 2026-12-12

## Before / After Verification Summary (All 128 Tools — Mobile 390×844 & Desktop 1366×768)

| Metric | Before | After |
| --- | ---: | ---: |
| Tools passing live Chromium QA (`PASS` + `PASS_HARDWARE_MOCKED`) | 64 / 128 | **128 / 128 (100%)** |
| Runtime JS crashes (`BROKEN_CRASH`) | 28 | **0** |
| Broken UI / collapsed or invisible widgets (`BROKEN_UI`) | 6 | **0** |
| Latent null DOM crashes (`BROKEN_LATENT_DOM`) | 5 | **0** |
| Axe-Core critical accessibility violations (`A11Y_OR_OVERFLOW`) | 25 | **0** |
| Mobile/Desktop horizontal overflow (>4px) & high CLS (>=0.1) | 0 | **0** |
| Category navigation orphans (missing from Header 13-category menu) | 16 | **0** |
| AdSense / YMYL policy flags (`qa/policy-flags.csv`) | 6 | **0** |

## Root Causes Fixed

1. **Stripped Legacy Tool CSS (`src/styles/global.css`)**:
   - Restored `.credit-card-box` (high-contrast calibrated ISO-7810 card graphic on `visual_acuity_snellen`), `.snellen-container`, `.duochrome-mode`, `.mirror-mode`, `.optotype-row`, `.acuity-label`, `.optotype`, `.radar-panel`, `.meter-container`, `.gauge-container`, `.chart-wrapper`, `#map`, `.receipt-card`, `.swatch-btn`, `.pattern-card.active`, and fullscreen diagnostic overlays (`#diagnostic-layer`, `#test-overlay`, `#scrubber-overlay`, `#full-screen-layer`, `#strobe-overlay`, `#test-hud`, `#overlay-hud`, `#scrubber-hud`, `#strobe-box`, `#local-dimming-box`).
2. **Stripped Functional Overlays & Modals Restored**:
   - Restored fullscreen diagnostic layers and interactive modals on `visual_acuity_snellen`, `dead_pixel_check`, `dead_pixel_strobe`, `oled_burnin_protector`, `oled_burn_in_fixer`, `monitor_backlight_bleed`, `stroboscope_tachometer`, `mandi_chest_lucky_picker`, `black_scholes_heatmap`, and `ai_face_age_scanner`.
   - Added null-guards and hidden compatibility sinks for stripped sidebar status readouts and tour overlays across 24 additional tools so no callback or hardware event can throw `TypeError: Cannot read/set properties of null`.
3. **External CDN Script Ordering & Preact Island Hydration (`src/pages/tool/[slug].astro`)**:
   - Loaded declared `externalScripts` synchronously before `toolScript` on the 7 CDN-backed tools (fixing `L is not defined` on `google_takeout_visualizer`).
   - Switched active Preact tool islands (`amsler_grid_macular`, `docker_compose_linter`, `airdrop_web_universal`) from `client:visible` to `client:load` for instant first-click interactivity.
   - Removed duplicate `id="tool-app-stage"` attributes inside `toolHtml` on `frametime_csv_analyzer`, `har_sanitizer_viewer`, `mouse_touch_tester`, `screen_gpu_capability_report`, and `zfs_raid_calculator`.
4. **AdSense & YMYL Policy Safety (`qa/policy-flags.csv` → 0 Flags)**:
   - Replaced diopter prescription / driving requirement outputs in `visual_acuity_snellen` with a non-diagnostic Snellen/Metric/LogMAR informational summary modal (`openAcuitySummary`) and clear optometrist screening notice.
   - Added visible non-diagnostic informational screening disclaimers to `blue_light_visualizer`, `color_blindness_sim`, `eye_dominance_test`, `iv_drip_rate_tapper`, and `pwm_flicker_eye_health_scanner`.
5. **Accessibility & Category Navigation Parity**:
   - Added descriptive `aria-label` attributes to unlabelled form controls and icon buttons across all tools (0 axe-core critical violations across all 128 tools).
   - Mapped the 5 legacy non-canonical category labels (`Games & Interactive`, `Input / Peripherals`, `Display / Graphics`, `Developer / Security`, `Hardware / Storage`) cleanly in `src/lib/taxonomy.ts` and `src/pages/category/[cat].astro` so all 128 tools are reachable from the Header Categories menu and `/tool` directory.
