// Cloudflare Worker for Security Headers, 301 Redirects, and Static Asset Routing

export interface Env {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

const REDIRECTS: Record<string, string> = {
  '/sitemap.xml': '/sitemap-index.xml',
  '/sitemap.html': '/sitemap',
  '/tool/compound_interest_sim': '/category/productivity-utility',
  '/tool/emergency_fund_calc': '/category/productivity-utility',
  '/tool/cagr_inflation_adjusted': '/category/productivity-utility',
  '/tool/dcf_valuation_model': '/category/productivity-utility',
  '/tool/net_worth_tracker_local': '/category/productivity-utility',
  '/tool/emi_true_cost_analyzer': '/category/productivity-utility',
  '/tool/sleep_debt_calculator': '/category/wellness-biofeedback',
  '/tool/blood_pressure_tracker': '/category/wellness-biofeedback',
  '/tool/body_fat_navy_method': '/category/wellness-biofeedback',
  '/tool/edpi_sensitivity_calc': '/tool/mouse_dpi_deviation_analyzer',
  '/tool/master_health_audit': '/',
  '/tool/master_hardware_diagnostic': '/',
  '/tool/circadian_rhythm_optimizer': '/category/wellness-biofeedback',
  '/tool/box_breathing_haptic': '/category/wellness-biofeedback',
  '/tool/capillary_refill_test': '/category/wellness-biofeedback',
  '/tool/cognitive_load_manager': '/category/brain-cognition',
  '/tool/color_harmony_cvd_designer': '/tool/color_blindness_sim',
  '/tool/deep_work_session_planner': '/category/brain-cognition',
  '/tool/dopamine_detox_scheduler': '/category/brain-cognition',
  '/tool/focus_score_benchmark': '/category/brain-cognition',
  '/tool/gratitude_practice_tracker': '/category/wellness-biofeedback',
  '/tool/hydration_calculator_plus': '/category/wellness-biofeedback',
  '/tool/indoor_air_quality_estimator': '/category/productivity-utility',
  '/tool/cable_management_planner': '/category/productivity-utility',
  '/tool/inflation_purchasing_power_calc': '/category/productivity-utility',
  '/tool/meeting_fatigue_calculator': '/category/productivity-utility',
  '/tool/neural_fatigue_tracker': '/category/wellness-biofeedback',
  '/tool/ninja_cam_freeze': '/category/camera-sensor',
  '/tool/optical_lens_law_depth_meter': '/tool/focal_length_sim',
  '/tool/oxygen_tank_duration': '/category/wellness-biofeedback',
  '/tool/pcb_trace_width_calc': '/tool/resistor_camera_id',
  '/tool/pdf_local_signer': '/category/productivity-utility',
  '/tool/pdf_redactor_canvas': '/category/productivity-utility',
  '/tool/postural_sway_analyzer': '/category/wellness-biofeedback',
  '/tool/pupillary_light_reflex': '/tool/pupillary_distance_cam',
  '/tool/pursuit_tracking_test': '/category/vision-optometry',
  '/tool/reynolds_number_calc': '/category/productivity-utility',
  '/tool/saliva_hydration_index': '/category/wellness-biofeedback',
  '/tool/screen_to_eye_lux_calibrator': '/tool/screen_pixel_ruler',
  '/tool/sleep_apnea_breathing_analyzer': '/category/wellness-biofeedback',
  '/tool/sleep_quality_analyzer': '/category/wellness-biofeedback',
  '/tool/stress_level_predictor': '/category/wellness-biofeedback',
  '/tool/tongue_coating_scanner': '/category/wellness-biofeedback',
  '/blog': '/',
  '/tool/zfs_capacity_calc': '/tool/zfs_raid_calculator',
  '/tool/console_storage_calculator': '/tool/console_storage_planner',
  '/hubs/freelancer': '/category/productivity-utility',
  '/hubs/startup': '/category/productivity-utility',
  '/hubs/wellness': '/category/wellness-biofeedback',
  '/tool/beat_maker_typing': '/category/audio-sound',
  '/tool/bionic_reading_engine': '/category/wellness-biofeedback',
  '/tool/browser_history_analyzer': '/category/developer-data',
  '/tool/bulk_certificate_generator': '/category/crypto-security',
  '/tool/color_mixer_challenge': '/tool/css_oklch_palette_studio',
  '/tool/cron_job_visualizer': '/preset/webhook_hmac_schema_suite/cron-expression-next-run-simulator',
  '/tool/digital_dementia_risk_test': '/category/wellness-biofeedback',
  '/tool/emotion_sentiment_cam': '/category/camera-sensor',
  '/tool/eye_contact_tracker': '/category/camera-sensor',
  '/tool/eye_tracking_cognitive_load': '/category/vision-optometry',
  '/tool/finance_suite_local': '/category/productivity-utility',
  '/tool/flow_state_dashboard': '/category/brain-cognition',
  '/tool/gyro_balance_challenge': '/category/gaming-input',
  '/tool/health_metrics_dashboard': '/category/wellness-biofeedback',
  '/tool/latex_equation_editor': '/category/productivity-utility',
  '/tool/option_strategy_builder': '/tool/black_scholes_heatmap',
  '/tool/posture_guard_ai': '/category/wellness-biofeedback',
  '/tool/prompt_template_builder': '/tool/text_token_reducer',
  '/tool/regex_flowchart_gen': '/category/developer-data',
  '/tool/rhythm_synchronization_test': '/category/audio-sound',
  '/tool/ring_size_calibrator': '/category/everyday-fun',
  '/tool/satellite_view_guesser': '/category/everyday-fun',
  '/tool/screen_reader_sim': '/category/display-screen',
  '/tool/statistical_dist_plot': '/category/developer-data',
  '/tool/wiki_speed_racer': '/category/gaming-input',
  '/tool/advanced_search_operator_builder': '/category/productivity-utility',
  '/tool/breathing_coherence_trainer': '/category/wellness-biofeedback',
  '/tool/curl_to_fetch_axios': '/preset/webhook_hmac_schema_suite/curl-to-fetch-python-n8n-converter',
  '/tool/monitor_dead_zone_ruler': '/tool/screen_pixel_ruler',
  '/category/games-interactive': '/category/gaming-input',
  '/category/display-graphics': '/category/display-screen',
  '/category/developer-security': '/category/crypto-security',
  '/category/input-peripherals': '/category/gaming-input',
  '/category/hardware-storage': '/category/hardware-diagnostics',
};

const GONE_ROUTES = new Set([
  '/tool/background_remover_ai',
  '/tool/image_compressor_converter',
  '/tool/ocr_image_to_text',
  '/tool/pdf_compressor',
  '/tool/pdf_merge_reorder',
  '/tool/pdf_metadata_remover',
  '/tool/pdf_split_pages',
  '/tool/whisper_audio_transcriber',
]);

const SECURITY_HEADERS: Record<string, string> = {
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=(), accelerometer=*, gyroscope=*, magnetometer=*, unload=*',
  'Content-Security-Policy-Report-Only': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com https://static.cloudflareinsights.com https://cdn.webpushr.com https://*.google.com https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://*.googleadservices.com https://*.doubleclick.net https://ep2.adtrafficquality.google https://*.adtrafficquality.google blob: data:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; media-src 'self' blob: data:; connect-src 'self' https: wss: blob: data: https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://ep2.adtrafficquality.google https://*.adtrafficquality.google; worker-src 'self' blob:; frame-src 'self' https://googleads.g.doubleclick.net https://*.googlesyndication.com https://*.google.com https://*.doubleclick.net https://ep2.adtrafficquality.google https://*.adtrafficquality.google https://*.googleadservices.com; object-src 'none'; base-uri 'self';",
};

const NOINDEX_NON_HTML_PATHS = new Set([
  '/search-index.json',
  '/rss.xml',
  '/tools.json',
]);

function isVerificationOrStaticHtml(pathname: string): boolean {
  return (
    pathname === '/404.html' ||
    pathname.startsWith('/mywot') ||
    pathname.startsWith('/google')
  );
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const rawPathname = url.pathname;

    // 1. Determine canonical origin (strictly scoped to production host; never redirects local dev or preview domains)
    const needsHostRedirect =
      url.hostname === 'www.toolkitgen.com' ||
      (url.hostname === 'toolkitgen.com' && url.protocol === 'http:');
    const targetOrigin = needsHostRedirect ? 'https://toolkitgen.com' : url.origin;

    // 2. Normalize trailing slash and legacy .html suffix BEFORE checking REDIRECTS/GONE_ROUTES
    //    so retired .html slugs and www/http requests resolve in ONE single 301 hop.
    let normalizedPath = rawPathname;
    if (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
      normalizedPath = normalizedPath.slice(0, -1);
    }

    const hadHtmlExt =
      normalizedPath.endsWith('.html') &&
      normalizedPath !== '/sitemap.html' &&
      !isVerificationOrStaticHtml(normalizedPath);

    const lookupPath = hadHtmlExt ? normalizedPath.slice(0, -'.html'.length) || '/' : normalizedPath;

    // 3. 410 Gone for permanently removed commodity tools (both extensionless and .html)
    if (GONE_ROUTES.has(lookupPath)) {
      return new Response('410 Gone - This utility has been permanently removed.', {
        status: 410,
        statusText: 'Gone',
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    // 4. Direct single-hop 301 redirects (retired tools, /sitemap.xml, /sitemap.html, legacy categories)
    const mappedTarget = REDIRECTS[normalizedPath] || REDIRECTS[lookupPath];
    if (mappedTarget) {
      return Response.redirect(`${targetOrigin}${mappedTarget}${url.search}`, 301);
    }

    // 5. Blog wildcard redirect: /blog/** -> /
    if (lookupPath.startsWith('/blog/')) {
      return Response.redirect(`${targetOrigin}/`, 301);
    }

    // 6. Single-hop canonical redirect for www/http, trailing slash, or legacy .html on live pages
    if (needsHostRedirect || normalizedPath !== rawPathname || hadHtmlExt) {
      return Response.redirect(`${targetOrigin}${lookupPath}${url.search}`, 301);
    }

    const pathname = lookupPath;

    // Serve the HTML sitemap at its extensionless canonical URL
    let assetRequest = request;
    if (pathname === '/sitemap') {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = '/sitemap.html';
      assetRequest = new Request(assetUrl, request);
    }

    // Fetch static asset
    try {
      const response = await env.ASSETS.fetch(assetRequest);

      // Clone response and attach corporate-grade security headers
      const newHeaders = new Headers(response.headers);
      for (const [key, val] of Object.entries(SECURITY_HEADERS)) {
        newHeaders.set(key, val);
      }

      // Prevent Googlebot from indexing raw JSON/RSS feeds as web pages
      if (NOINDEX_NON_HTML_PATHS.has(pathname)) {
        newHeaders.set('X-Robots-Tag', 'noindex, follow');
      }

      // Immutable caching for hashed assets
      if (pathname.startsWith('/_astro/') || pathname.startsWith('/assets/')) {
        newHeaders.set('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (response.headers.get('content-type')?.includes('text/html')) {
        newHeaders.set('Cache-Control', 'public, max-age=0, must-revalidate');
      }

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    } catch {
      return new Response('404 Not Found', { status: 404, statusText: 'Not Found' });
    }
  },
};
