# ToolkitGen Ethical Distribution & Referral Playbook (Phase D)

> **Policy Rule**: Manual, value-first sharing only. Zero link spam, zero automated posting, zero incentivized traffic, and zero click encouragement. Every shared URL must be a real, standalone, privacy-safe utility that directly solves the reader's question.

---

## 1. Priority Clusters (High RPM & Natural Sharing Potential)

### Cluster A: Vision / Optometry & Display Ergonomics (`1.35x` priority)
- **Hero URLs**:
  - `https://toolkitgen.com/tool/pupillary_distance_cam`
  - `https://toolkitgen.com/tool/visual_acuity_snellen`
  - `https://toolkitgen.com/tool/astigmatism_fan_chart`
  - `https://toolkitgen.com/tool/contrast_sensitivity_function`
  - `https://toolkitgen.com/tool/pwm_flicker_eye_health_scanner`
  - `https://toolkitgen.com/tool/blue_light_visualizer`
- **Target Communities (Answer-First Participation)**:
  - `r/glasses`, `r/optometry` (strictly as educational screening/reference, always noting non-clinical status), `r/PWM_Sensitive`, `r/Monitors`, `r/OLED_Gaming`
  - Hacker News / Lobsters discussions on OLED PWM flicker, screen ergonomics, and browser-based camera/WebGL utilities
- **Distribution Angle**: Emphasize zero-upload local execution ("runs entirely in browser memory, no photo or camera stream uploaded").

### Cluster B: Audio & Acoustic Diagnostics (`1.25x` priority)
- **Hero URLs**:
  - `https://toolkitgen.com/tool/hearing_age_test`
  - `https://toolkitgen.com/tool/hearing_audiogram_test`
  - `https://toolkitgen.com/tool/tinnitus_frequency_matcher`
  - `https://toolkitgen.com/tool/spatial_audio_seal_tester`
  - `https://toolkitgen.com/tool/headphone_driver_rattle_test`
  - `https://toolkitgen.com/tool/lufs_loudness_meter`
- **Target Communities**:
  - `r/headphones`, `r/audiophile`, `r/inearfidelity`, `r/audioengineering`, `r/tinnitus` (educational pitch-matching context only), Head-Fi forums
- **Distribution Angle**: Instant Web Audio API test tones without downloading calibration WAV packs or installing DAW plugins.

### Cluster C: Hardware, Storage & Developer Utilities (`1.15x` priority)
- **Hero URLs**:
  - `https://toolkitgen.com/tool/zfs_raid_calculator`
  - `https://toolkitgen.com/tool/monitor_refresh_tester`
  - `https://toolkitgen.com/tool/oled_burnin_protector`
  - `https://toolkitgen.com/tool/gamepad_drift_visualizer`
  - `https://toolkitgen.com/tool/sqlite_wasm_explorer`
  - `https://toolkitgen.com/tool/docker_compose_linter`
- **Target Communities**:
  - `r/zfs`, `r/truenas`, `r/homelab`, `r/selfhosted`, `r/SteamDeck`, `r/Controller`, `r/webdev`, `r/LocalLLaMA`
  - GitHub Awesome lists (`awesome-selfhosted`, `awesome-web-tools`, `awesome-privacy`, `awesome-wasm`) via clean PRs citing offline/local execution.

---

## 2. Weekly Distribution Cadence (30–45 Minutes / Week)
- [ ] Pick **2–3 live threads** where a user asks how to test PD, PWM flicker, headphone driver rattle, controller drift, or ZFS RAIDZ2 usable TiB.
- [ ] Write a complete, helpful answer directly in the comment first, then include a single clean link to the matching `toolkitgen.com` tool with disclosure ("built this free in-browser tool; runs locally with no upload").
- [ ] Submit **1 curated resource directory / Awesome list PR** per week for privacy-first client-side tools (SQLite WASM, EXIF Scrubber, Local AES-GCM Vault, ZFS RAID Calculator).
- [ ] Share **1 diagnostic guide** (`https://toolkitgen.com/guide/*`) when a new hardware or browser issue trends (e.g., iPhone ProMotion 120Hz Safari behavior, foldable hinge posture APIs, OLED burn-in uniformity).

## 3. Referral & Backlink Hygiene
- Never use URL shorteners or UTM spam in organic forum answers (keep canonical `https://toolkitgen.com/...` URLs so earned links pass full SEO equity).
- Track referral sessions in GA4 (`Acquisition -> Traffic acquisition -> Session source/medium`) and cross-check RPM in `growth/data/adsense_pages.csv`.
- Immediately stop promoting any source/URL combo whose AdSense CTR exceeds `3.0%` or Page RPM stays below `$0.50` over `>= 50` page views.
