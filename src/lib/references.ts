export interface ExternalReference {
  title: string;
  url: string;
  publisher: string;
  note: string;
}

/**
 * Verified primary-source technical standards and official documentation
 * for top traffic/revenue tools + Wave 1 & Wave 2A tools.
 * Every URL points to an authoritative specification or official docs page.
 */
export const TOOL_REFERENCES: Record<string, ExternalReference[]> = {
  ble_rssi_meter: [
    {
      title: 'Bluetooth Core Specification',
      url: 'https://www.bluetooth.com/specifications/specs/',
      publisher: 'Bluetooth SIG',
      note: 'Defines BLE advertising packets, TxPower levels, and RSSI dBm reporting.',
    },
    {
      title: 'Web Bluetooth API Specification',
      url: 'https://webbluetoothcg.github.io/web-bluetooth/',
      publisher: 'W3C Web Bluetooth CG',
      note: 'Browser GATT discovery and user-gesture permission model.',
    },
  ],
  smd_resistor_capacitor_decoder: [
    {
      title: 'IEC 60062: Marking Codes for Resistors and Capacitors',
      url: 'https://webstore.iec.ch/en/publication/25305',
      publisher: 'IEC',
      note: 'International standard for 3/4-digit, R-notation, EIA-96, and capacitor markings.',
    },
    {
      title: 'MediaDevices.getUserMedia() API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia',
      publisher: 'MDN Web Docs',
      note: 'Local rear-camera access used by the optional macro magnifier.',
    },
  ],
  resistor_camera_id: [
    {
      title: 'IEC 60062: Marking Codes for Resistors and Capacitors',
      url: 'https://webstore.iec.ch/en/publication/25305',
      publisher: 'IEC',
      note: 'Defines 4-band and 5-band axial resistor color code multipliers and tolerances.',
    },
    {
      title: 'MediaDevices.getUserMedia() API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia',
      publisher: 'MDN Web Docs',
      note: 'Local camera stream capture for live optical band inspection.',
    },
  ],
  touchscreen_deadzone_ghost_test: [
    {
      title: 'W3C Pointer Events Level 3',
      url: 'https://www.w3.org/TR/pointerevents3/',
      publisher: 'W3C',
      note: 'Unified multi-touch pointer ID, coordinate, and touch-action specification.',
    },
    {
      title: 'Touch Events & touch-action CSS Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Touch_events',
      publisher: 'MDN Web Docs',
      note: 'Browser handling of simultaneous multi-touch points and gesture suppression.',
    },
  ],
  bluetooth_audio_latency_test: [
    {
      title: 'W3C Web Audio API Specification',
      url: 'https://www.w3.org/TR/webaudio/',
      publisher: 'W3C',
      note: 'High-precision AudioContext.currentTime clock used to schedule 1 Hz sync clicks.',
    },
    {
      title: 'Bluetooth LE Audio & LC3 Overview',
      url: 'https://www.bluetooth.com/learn-about-bluetooth/feature-enhancements/le-audio/',
      publisher: 'Bluetooth SIG',
      note: 'Documents LC3 low-latency framing compared against classic A2DP codecs.',
    },
  ],
  env_secret_scrubber: [
    {
      title: 'OWASP Secrets Management Cheat Sheet',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html',
      publisher: 'OWASP',
      note: 'Best practices for preventing credential leaks in logs, env files, and CI.',
    },
    {
      title: 'RFC 7519: JSON Web Token (JWT)',
      url: 'https://datatracker.ietf.org/doc/html/rfc7519',
      publisher: 'IETF',
      note: 'Defines the 3-segment base64url JWT structure matched by the scrubber.',
    },
  ],
  mcp_config_converter: [
    {
      title: 'Model Context Protocol Specification',
      url: 'https://modelcontextprotocol.io/specification/',
      publisher: 'Model Context Protocol',
      note: 'Core stdio and Streamable HTTP transport architecture for MCP servers.',
    },
    {
      title: 'Claude Code MCP Configuration Docs',
      url: 'https://code.claude.com/docs/en/mcp',
      publisher: 'Anthropic',
      note: 'Official .mcp.json mcpServers schema and environment variable expansion.',
    },
    {
      title: 'VS Code MCP Servers Documentation',
      url: 'https://code.visualstudio.com/docs/copilot/customization/mcp-servers',
      publisher: 'Microsoft',
      note: 'Official .vscode/mcp.json servers, inputs, and envFile specification.',
    },
  ],
  screenshot_secret_scanner: [
    {
      title: 'HTML5 Canvas 2D Context Specification',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API',
      publisher: 'MDN Web Docs',
      note: 'Local pixel buffer overwrite used for flattened PNG redaction.',
    },
    {
      title: 'OWASP Secrets Management Cheat Sheet',
      url: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html',
      publisher: 'OWASP',
      note: 'Guidance on rotating exposed API tokens and sanitizing screenshots.',
    },
  ],
  camera_dead_pixel_test: [
    {
      title: 'ISO 12232: Digital Still Cameras — ISO Speed & Noise',
      url: 'https://www.iso.org/standard/73758.html',
      publisher: 'ISO',
      note: 'Standard framework for dark-frame sensor noise and hot-pixel evaluation.',
    },
    {
      title: 'Canvas ImageData API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/ImageData',
      publisher: 'MDN Web Docs',
      note: 'Direct RGBA pixel luminance inspection in local browser memory.',
    },
  ],
  speaker_water_eject_test: [
    {
      title: 'W3C Web Audio API — OscillatorNode',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/OscillatorNode',
      publisher: 'MDN Web Docs',
      note: 'Local 165 Hz low-frequency tone and 20 Hz–20 kHz sweep synthesis.',
    },
    {
      title: 'IEC 60529: Degrees of Protection (IP Code)',
      url: 'https://www.iec.ch/ip-ratings',
      publisher: 'IEC',
      note: 'Explains IP67/IP68 liquid-ingress ratings for smartphones and wearables.',
    },
  ],
  visual_acuity_snellen: [
    {
      title: 'ISO 8596: Ophthalmic Optics — Visual Acuity Testing',
      url: 'https://www.iso.org/standard/69042.html',
      publisher: 'ISO',
      note: 'Angular optotype sizing standard (5 arcminutes at reference viewing distance).',
    },
    {
      title: 'CSS Values and Units (Physical vs CSS Pixels)',
      url: 'https://www.w3.org/TR/css-values-4/',
      publisher: 'W3C',
      note: 'Explains why card-width calibration is required for accurate optotype scaling.',
    },
  ],
  oled_burnin_protector: [
    {
      title: 'IEC 62341-6-1: OLED Display Optical Measurement Methods',
      url: 'https://webstore.iec.ch/en/publication/27438',
      publisher: 'IEC',
      note: 'Standard gray-field uniformity and luminance degradation methodology for OLEDs.',
    },
    {
      title: 'Fullscreen API Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API',
      publisher: 'MDN Web Docs',
      note: 'Used to display edge-to-edge solid RGB and IRE gray test slides.',
    },
  ],
  oled_burn_in_fixer: [
    {
      title: 'IEC 62341-6-1: OLED Display Measurement Methods',
      url: 'https://webstore.iec.ch/en/publication/27438',
      publisher: 'IEC',
      note: 'Reference for OLED pixel wear and temporary image retention behavior.',
    },
    {
      title: 'W3C RequestAnimationFrame Timing',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame',
      publisher: 'MDN Web Docs',
      note: 'Display-synchronized frame pacing for pixel-cycling patterns.',
    },
  ],
  dead_pixel_check: [
    {
      title: 'ISO 9241-307: Electronic Visual Display Pixel Defect Classes',
      url: 'https://www.iso.org/standard/43487.html',
      publisher: 'ISO',
      note: 'Defines Class 0/1/2/3 bright, dark, and subpixel defect tolerances.',
    },
    {
      title: 'Fullscreen API Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fullscreen_API',
      publisher: 'MDN Web Docs',
      note: 'Enables borderless primary-color inspection across the entire panel.',
    },
  ],
  sensor_dust_visualizer: [
    {
      title: 'HTML5 File API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/File_API',
      publisher: 'MDN Web Docs',
      note: 'Reads high-resolution f/16–f/22 sky test frames strictly in local browser memory.',
    },
    {
      title: 'Canvas 2D Pixel Manipulation',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas',
      publisher: 'MDN Web Docs',
      note: 'High-pass contrast stretching used to reveal faint dust diffraction spots.',
    },
  ],
  webcam_heart_rate_ppg: [
    {
      title: 'MediaDevices.getUserMedia() API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia',
      publisher: 'MDN Web Docs',
      note: 'Local webcam frame sampling for optical green-channel photoplethysmography.',
    },
    {
      title: 'IEEE rPPG Signal Processing Literature',
      url: 'https://ieeexplore.ieee.org/Xplore/home.jsp',
      publisher: 'IEEE Xplore',
      note: 'Peer-reviewed remote photoplethysmography bandpass and FFT estimation methods.',
    },
  ],
  spatial_audio_seal_tester: [
    {
      title: 'W3C Web Audio API — BiquadFilter & Oscillator',
      url: 'https://www.w3.org/TR/webaudio/',
      publisher: 'W3C',
      note: 'Generates calibrated 60 Hz / 200 Hz bass-leakage and stereo panning cues.',
    },
    {
      title: 'ISO 226: Normal Equal-Loudness-Level Contours',
      url: 'https://www.iso.org/standard/83117.html',
      publisher: 'ISO',
      note: 'Human perceived loudness curves across sub-bass and midrange frequencies.',
    },
  ],
  mic_spectrum_analyzer: [
    {
      title: 'W3C Web Audio API — AnalyserNode FFT',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/AnalyserNode',
      publisher: 'MDN Web Docs',
      note: 'Real-time Fast Fourier Transform (FFT) frequency-domain spectrum analysis.',
    },
    {
      title: 'IEC 61672: Electroacoustics — Sound Level Meters',
      url: 'https://webstore.iec.ch/en/publication/5708',
      publisher: 'IEC',
      note: 'Reference for A-weighting and frequency-band acoustic measurement limits.',
    },
  ],
  mouse_polling_rate_hz: [
    {
      title: 'W3C Pointer Events — getCoalescedEvents()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/PointerEvent/getCoalescedEvents',
      publisher: 'MDN Web Docs',
      note: 'Reads high-frequency 1000 Hz+ mouse reports batched between display frames.',
    },
    {
      title: 'USB HID Specification',
      url: 'https://www.usb.org/hid',
      publisher: 'USB-IF',
      note: 'Defines 1 ms (1000 Hz) and 0.125 ms (8000 Hz) USB polling intervals.',
    },
  ],
  touchpad_gesture_heatmap: [
    {
      title: 'W3C Pointer Events Level 3',
      url: 'https://www.w3.org/TR/pointerevents3/',
      publisher: 'W3C',
      note: 'Browser pointer trajectory and multi-finger gesture event specification.',
    },
  ],
  gpu_thermal_throttling_test: [
    {
      title: 'WebGL 2.0 Specification',
      url: 'https://registry.khronos.org/webgl/specs/latest/2.0/',
      publisher: 'Khronos Group',
      note: 'Browser GPU shader execution pipeline used to measure sustained frame pacing.',
    },
  ],
  vibration_motor_test: [
    {
      title: 'W3C Vibration API Specification',
      url: 'https://www.w3.org/TR/vibration/',
      publisher: 'W3C',
      note: 'Defines navigator.vibrate() pulse patterns supported on Android Chromium.',
    },
  ],
  stroboscope_tachometer: [
    {
      title: 'Window.requestAnimationFrame() Timing',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame',
      publisher: 'MDN Web Docs',
      note: 'Frame-locked strobe flash cadence limited by display refresh rate (Hz).',
    },
  ],
  flicker_fusion_threshold: [
    {
      title: 'IEEE Std 1789: Recommended Practices for Modulating Current in High-Brightness LEDs',
      url: 'https://standards.ieee.org/ieee/1789/4479/',
      publisher: 'IEEE',
      note: 'Reference thresholds for flicker perception and biological sensitivity.',
    },
  ],
  llm_vram_calculator: [
    {
      title: 'GGUF Quantization Format Specification',
      url: 'https://github.com/ggml-org/ggml/blob/master/docs/gguf.md',
      publisher: 'ggml-org',
      note: 'Documents Q4_K_M, Q8_0, and FP16 bits-per-weight memory footprints.',
    },
  ],
  gamepad_drift_circularity_tester: [
    {
      title: 'W3C Gamepad API Specification',
      url: 'https://w3c.github.io/gamepad/',
      publisher: 'W3C',
      note: 'Defines navigator.getGamepads(), normalized axis ranges, triggers, and vibrationActuator.',
    },
    {
      title: 'WICG WebHID API Specification',
      url: 'https://wicg.github.io/webhid/',
      publisher: 'WICG',
      note: 'Raw USB HID input report interface enabling 500–8000 Hz controller polling in Chrome/Edge.',
    },
    {
      title: 'MDN Gamepad API Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Gamepad_API',
      publisher: 'MDN Web Docs',
      note: 'Browser compatibility notes for standard controller axes, buttons, and haptics.',
    },
  ],
  earphone_iem_diagnostic_suite: [
    {
      title: 'W3C Web Audio API Specification',
      url: 'https://www.w3.org/TR/webaudio/',
      publisher: 'W3C',
      note: 'Synthesizes click-free ramped oscillators, pink noise, and hard -6 dB safety limiting.',
    },
    {
      title: 'MDN StereoPannerNode Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/StereoPannerNode',
      publisher: 'MDN Web Docs',
      note: 'Precision left/right stereo panning and channel balance attenuation in browser memory.',
    },
    {
      title: 'ISO 226: Normal Equal-Loudness-Level Contours',
      url: 'https://www.iso.org/standard/83117.html',
      publisher: 'ISO',
      note: 'Reference for human loudness sensitivity across 20 Hz–20 kHz driver sweeps.',
    },
  ],
  hall_effect_socd_tester: [
    {
      title: 'W3C UI Events — KeyboardEvent Specification',
      url: 'https://www.w3.org/TR/uievents/',
      publisher: 'W3C',
      note: 'Defines keydown/keyup ordering and key repeat semantics used for SOCD detection.',
    },
    {
      title: 'MDN KeyboardEvent API Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent',
      publisher: 'MDN Web Docs',
      note: 'Documents KeyboardEvent.code, e.repeat filtering, and browser event dispatch.',
    },
    {
      title: 'W3C High Resolution Time Level 3',
      url: 'https://www.w3.org/TR/hr-time-3/',
      publisher: 'W3C',
      note: 'Monotonic performance.now() clock used to time counter-strafe overlap and rapid-trigger cycles.',
    },
  ],
  csv_data_cleaner_suite: [
    {
      title: 'IETF RFC 4180: Common Format and MIME Type for CSV Files',
      url: 'https://datatracker.ietf.org/doc/html/rfc4180',
      publisher: 'IETF',
      note: 'Defines quoted fields, escaped double-quotes, and multiline record syntax.',
    },
    {
      title: 'Unicode FAQ — UTF-8, UTF-16, UTF-32 & BOM',
      url: 'https://www.unicode.org/faq/utf_bom.html',
      publisher: 'Unicode Consortium',
      note: 'Documents Byte Order Mark (U+FEFF) behavior across spreadsheet importers.',
    },
    {
      title: 'WHATWG Encoding Standard',
      url: 'https://encoding.spec.whatwg.org/',
      publisher: 'WHATWG',
      note: 'Browser UTF-8 decoding and BOM handling rules.',
    },
  ],
  bank_statement_qbo_ofx_converter: [
    {
      title: 'ISO 20022 Financial Messaging (CAMT.053 Bank-to-Customer Statement)',
      url: 'https://www.iso20022.org/',
      publisher: 'ISO 20022',
      note: 'International XML bank statement schema for CAMT.053 exports.',
    },
    {
      title: 'Financial Data Exchange (OFX / Open Financial Exchange)',
      url: 'https://www.financialdataexchange.org/',
      publisher: 'FDX / OFX',
      note: 'Specification governing OFX/QBO transaction tags, FITID uniqueness, and ledger balances.',
    },
    {
      title: 'MDN DOMParser API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/DOMParser',
      publisher: 'MDN Web Docs',
      note: 'Used to parse CAMT.053 XML statements locally in browser memory.',
    },
  ],
  gs1_digital_link_suite: [
    {
      title: 'GS1 Digital Link Standard (URI Syntax)',
      url: 'https://ref.gs1.org/standards/digital-link/',
      publisher: 'GS1',
      note: 'Normative /01/{GTIN} URI path and Application Identifier query rules.',
    },
    {
      title: 'GS1 General Specifications',
      url: 'https://ref.gs1.org/standards/genspecs/',
      publisher: 'GS1',
      note: 'Defines GTIN-8/12/13/14 structure, AIs (10/11/17/21), and barcode quiet zones.',
    },
    {
      title: 'GS1 Check Digit Calculation Standard',
      url: 'https://www.gs1.org/services/how-calculate-check-digit-manually',
      publisher: 'GS1',
      note: 'Official modulo-10 weighted check-digit algorithm for GTIN validation.',
    },
  ],
  i18n_localization_fixer_suite: [
    {
      title: 'Unicode ICU MessageFormat User Guide',
      url: 'https://unicode-org.github.io/icu/userguide/format_parse/messages/',
      publisher: 'Unicode ICU',
      note: 'Normative plural, select, and balanced-brace argument syntax.',
    },
    {
      title: 'OASIS XLIFF Version 2.0 Specification',
      url: 'https://docs.oasis-open.org/xliff/xliff-core/v2.0/xliff-core-v2.0.html',
      publisher: 'OASIS',
      note: 'Standard XML localization interchange format for unit/source/target pairs.',
    },
    {
      title: 'GNU Gettext Manual — The Format of PO Files',
      url: 'https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html',
      publisher: 'GNU',
      note: 'Defines msgid, msgstr, and plural syntax for gettext localization files.',
    },
  ],
  ecommerce_feed_validator_suite: [
    {
      title: 'Google Merchant Center Product Data Specification',
      url: 'https://support.google.com/merchants/answer/7052112',
      publisher: 'Google',
      note: 'Official attribute rules for g:id, g:price, g:availability, g:gtin, and image minimums.',
    },
    {
      title: 'IETF RFC 4180: Common Format and MIME Type for CSV Files',
      url: 'https://datatracker.ietf.org/doc/html/rfc4180',
      publisher: 'IETF',
      note: 'Governs quoted field escaping for Shopify, Meta, TikTok, and Pinterest CSV feeds.',
    },
    {
      title: 'GS1 Global Trade Item Number (GTIN) Standard',
      url: 'https://www.gs1.org/standards/id-keys/gtin',
      publisher: 'GS1',
      note: 'Defines GTIN-8/12/13/14 structure and Mod-10 check-digit validation.',
    },
  ],
  subtitle_caption_qc_suite: [
    {
      title: 'W3C WebVTT: The Web Video Text Tracks Format',
      url: 'https://www.w3.org/TR/webvtt1/',
      publisher: 'W3C',
      note: 'Normative WebVTT cue timestamp syntax and header structure.',
    },
    {
      title: 'Netflix Timed Text Style Guide: General Requirements',
      url: 'https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements',
      publisher: 'Netflix Partner Help',
      note: 'Industry 42-character line-length and 17-20 CPS reading-speed benchmarks.',
    },
    {
      title: 'W3C Web Audio API Specification',
      url: 'https://www.w3.org/TR/webaudio/',
      publisher: 'W3C',
      note: 'Used for local decodeAudioData() RMS silence and dead-air scanning.',
    },
  ],
  email_dmarc_header_analyzer: [
    {
      title: 'IETF RFC 7489: Domain-based Message Authentication, Reporting, and Conformance (DMARC)',
      url: 'https://datatracker.ietf.org/doc/html/rfc7489',
      publisher: 'IETF',
      note: 'Defines DMARC aggregate XML report schema, SPF/DKIM alignment, and disposition.',
    },
    {
      title: 'IETF RFC 5322: Internet Message Format',
      url: 'https://datatracker.ietf.org/doc/html/rfc5322',
      publisher: 'IETF',
      note: 'Specification for raw email headers, Received hop chains, and date fields.',
    },
    {
      title: 'BIMI Group Implementation Guide (SVG Tiny PS 1.2)',
      url: 'https://bimigroup.org/implementation-guide/',
      publisher: 'BIMI Group',
      note: 'Requirements for baseProfile="tiny-ps", version="1.2", title, and script-free logos.',
    },
  ],
  webhook_hmac_schema_suite: [
    {
      title: 'IETF RFC 2104: HMAC — Keyed-Hashing for Message Authentication',
      url: 'https://datatracker.ietf.org/doc/html/rfc2104',
      publisher: 'IETF',
      note: 'Normative HMAC-SHA256 authentication standard used by Stripe, GitHub, Shopify, and Meta.',
    },
    {
      title: 'W3C Web Cryptography API Specification',
      url: 'https://www.w3.org/TR/WebCryptoAPI/',
      publisher: 'W3C',
      note: 'Native browser crypto.subtle.importKey and sign primitives executed locally.',
    },
    {
      title: 'JSON Schema Specification (Draft 2020-12)',
      url: 'https://json-schema.org/specification',
      publisher: 'JSON Schema',
      note: 'Standard schema grammar emitted by the JSON-to-Schema generator.',
    },
  ],
  ai_text_prompt_cleaner_suite: [
    {
      title: 'Unicode Standard Annex #44: Unicode Character Database',
      url: 'https://unicode.org/reports/tr44/',
      publisher: 'Unicode Consortium',
      note: 'Defines zero-width format characters (U+200B, U+200C, U+200D, U+FEFF) and punctuation.',
    },
    {
      title: 'IETF RFC 8259: The JavaScript Object Notation (JSON) Data Interchange Format',
      url: 'https://datatracker.ietf.org/doc/html/rfc8259',
      publisher: 'IETF',
      note: 'Strict JSON grammar enforced during string-aware LLM output repair.',
    },
    {
      title: 'W3C Clipboard API and Events',
      url: 'https://www.w3.org/TR/clipboard-apis/',
      publisher: 'W3C',
      note: 'Governs ClipboardItem rich-text and plain-text copy fallbacks.',
    },
  ],
  utm_ga4_campaign_suite: [
    {
      title: 'Google Analytics 4: Event Naming Rules & Limits',
      url: 'https://support.google.com/analytics/answer/9267744',
      publisher: 'Google',
      note: 'Official 40-char event name, 25 custom parameter, and 100-char value limits.',
    },
    {
      title: 'IETF RFC 9309: Robots Exclusion Protocol',
      url: 'https://datatracker.ietf.org/doc/html/rfc9309',
      publisher: 'IETF',
      note: 'Normative robots.txt longest-match precedence, wildcards (*), and end anchors ($).',
    },
    {
      title: 'The Open Graph Protocol Specification',
      url: 'https://ogp.me/',
      publisher: 'Open Graph',
      note: 'Defines og:title, og:description, og:image, and og:url social metadata tags.',
    },
  ],
};

const CATEGORY_FALLBACK_REFERENCES: Record<string, ExternalReference[]> = {
  'audio-sound': [
    {
      title: 'W3C Web Audio API Specification',
      url: 'https://www.w3.org/TR/webaudio/',
      publisher: 'W3C',
      note: 'Standard browser audio synthesis, filtering, and FFT analysis engine.',
    },
  ],
  'display-screen': [
    {
      title: 'ISO 9241-307: Electronic Visual Display Requirements',
      url: 'https://www.iso.org/standard/43487.html',
      publisher: 'ISO',
      note: 'International display defect, luminance, and uniformity reference.',
    },
  ],
  'hardware-diagnostics': [
    {
      title: 'MDN Web APIs Reference',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API',
      publisher: 'MDN Web Docs',
      note: 'Browser hardware and sensor interfaces executed locally on device.',
    },
  ],
  'vision-optometry': [
    {
      title: 'ISO 8596: Ophthalmic Optics — Visual Acuity Testing',
      url: 'https://www.iso.org/standard/69042.html',
      publisher: 'ISO',
      note: 'Clinical visual screening reference (informational browser screening only).',
    },
  ],
  'wellness-biofeedback': [
    {
      title: 'MDN Web APIs — Performance & Timing',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Performance_API',
      publisher: 'MDN Web Docs',
      note: 'High-resolution browser timers used for pacing and informational feedback.',
    },
  ],
  'gaming-input': [
    {
      title: 'W3C Pointer & Gamepad Events',
      url: 'https://www.w3.org/TR/pointerevents3/',
      publisher: 'W3C',
      note: 'Browser input event timing and coalesced high-polling-rate reporting.',
    },
  ],
  'camera-sensor': [
    {
      title: 'MediaDevices.getUserMedia() API',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia',
      publisher: 'MDN Web Docs',
      note: 'Local camera and device sensor stream capture in browser memory.',
    },
  ],
  'crypto-security': [
    {
      title: 'W3C Web Cryptography API',
      url: 'https://www.w3.org/TR/WebCryptoAPI/',
      publisher: 'W3C',
      note: 'Native browser cryptographic primitives for local security utilities.',
    },
  ],
  'developer-data': [
    {
      title: 'MDN Web Docs — Web Standards & Data Formats',
      url: 'https://developer.mozilla.org/en-US/docs/Web',
      publisher: 'MDN Web Docs',
      note: 'Reference documentation for browser-side parsing and developer specs.',
    },
  ],
  'network-connectivity': [
    {
      title: 'MDN Network Information & Fetch Standards',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming',
      publisher: 'MDN Web Docs',
      note: 'Client-side timing and connection measurement APIs.',
    },
  ],
  'brain-cognition': [
    {
      title: 'W3C High Resolution Time Level 2',
      url: 'https://www.w3.org/TR/hr-time-2/',
      publisher: 'W3C',
      note: 'Sub-millisecond performance.now() timing for reaction and cognitive pacing.',
    },
  ],
  'productivity-utility': [
    {
      title: 'MDN Web Docs — Browser Storage & Utilities',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API',
      publisher: 'MDN Web Docs',
      note: 'Standard browser APIs for local execution without uploading inputs.',
    },
  ],
  'everyday-fun': [
    {
      title: 'W3C Web Crypto — crypto.getRandomValues()',
      url: 'https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues',
      publisher: 'MDN Web Docs',
      note: 'Cryptographically strong browser randomness and local utility APIs.',
    },
  ],
};

export function getToolReferences(
  toolId: string,
  categorySlug: string,
  customRefs?: ExternalReference[]
): ExternalReference[] {
  if (customRefs && customRefs.length > 0) return customRefs;
  if (TOOL_REFERENCES[toolId]) return TOOL_REFERENCES[toolId];
  return CATEGORY_FALLBACK_REFERENCES[categorySlug] || CATEGORY_FALLBACK_REFERENCES['hardware-diagnostics'];
}
