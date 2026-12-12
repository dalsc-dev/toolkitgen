#!/usr/bin/env python3
"""Unit tests for Phase B Growth Engine (ingest, model, decide, SEO & AdSense guards)."""

import unittest
from growth.model import (
    calc_monthly_revenue,
    calc_page_rpm,
    evaluate_policy_flags,
    evaluate_seo_guard,
)


class TestGrowthModel(unittest.TestCase):
    def test_revenue_identity_matches_baseline(self):
        # 2,928 * 1.06 * 1.44 / 1000 = 4.469 -> 4.47 USD/mo
        rev = calc_monthly_revenue(2928, 1.06, 1.44)
        self.assertAlmostEqual(rev, 4.47, places=2)
        self.assertAlmostEqual(calc_page_rpm(1.06, 1.44), 1.53, places=2)

    def test_target_path_reaches_50_usd(self):
        # 15,600 PVs * 2.15 imp/page * $1.50 imp RPM / 1000 = $50.31/mo
        rev = calc_monthly_revenue(15600, 2.15, 1.50)
        self.assertGreaterEqual(rev, 50.0)

    def test_seo_change_guard_protects_top10_with_20_impressions(self):
        protected_page = {"gsc": {"position": 7.4, "impressions": 25}}
        self.assertEqual(evaluate_seo_guard(protected_page), "PROTECTED")

        low_imp_page = {"gsc": {"position": 5.0, "impressions": 12}}
        self.assertEqual(evaluate_seo_guard(low_imp_page), "ELIGIBLE")

        page2 = {"gsc": {"position": 14.2, "impressions": 180}}
        self.assertEqual(evaluate_seo_guard(page2), "ELIGIBLE")

    def test_policy_guards_flag_high_ctr_and_low_rpm(self):
        targets = {"max_safe_ctr_pct": 3.0, "min_monetizing_rpm_usd": 0.5}
        risky_ctr = {
            "page_type": "tool",
            "content_word_count": 600,
            "adsense": {"ctr_pct": 3.8, "page_rpm": 2.4, "page_views": 120},
        }
        flags = evaluate_policy_flags(risky_ctr, targets)
        self.assertTrue(any("HIGH_CTR_POLICY_CHECK" in f for f in flags))

        low_rpm = {
            "page_type": "tool",
            "content_word_count": 600,
            "adsense": {"ctr_pct": 0.4, "page_rpm": 0.28, "page_views": 200},
        }
        flags2 = evaluate_policy_flags(low_rpm, targets)
        self.assertTrue(any("LOW_RPM_NON_MONETIZING" in f for f in flags2))


if __name__ == "__main__":
    unittest.main()
