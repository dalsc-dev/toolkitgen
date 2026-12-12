export interface SeoProps {
  title: string;
  description: string;
  canonical?: string;
  ogType?: 'website' | 'article';
  ogImage?: string;
  noindex?: boolean;
}

export function formatTitle(title: string): string {
  const brand = 'Toolkit Gen';
  if (!title) return `Toolkit Gen | Free Online Tools & Calculators`;

  const trimmed = title.trim();

  // If already ends with brand suffix and length <= 60, return as-is
  if ((trimmed.endsWith(`| ${brand}`) || trimmed.endsWith(`- ${brand}`)) && trimmed.length <= 60) {
    return trimmed;
  }

  // Remove existing trailing brand suffix if present
  const clean = trimmed.replace(/\s*[|\-]\s*Toolkit Gen.*$/i, '').trim();
  if (!clean || clean === brand) {
    return `Toolkit Gen | Free Online Tools & Calculators`;
  }

  // Target length <= 60 chars including " | Toolkit Gen" (14 chars)
  const suffix = ` | ${brand}`;
  const maxPrefixLen = 60 - suffix.length; // 46 chars
  if (clean.length <= maxPrefixLen) {
    return `${clean}${suffix}`;
  }

  // Trim on word boundary when possible to avoid awkward mid-word truncation
  const slice = clean.slice(0, maxPrefixLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const prefix = (lastSpace >= 24 ? slice.slice(0, lastSpace) : slice).replace(/[\s,:\-–—&]+$/, '').trim();

  return `${prefix}…${suffix}`;
}

export function formatDescription(desc: string): string {
  if (!desc) return 'Free browser-based tools, calculators, and utilities. Calculations run in your browser, and inputs are not uploaded to our servers.';
  const clean = desc.replace(/\s+/g, ' ').trim();
  if (clean.length > 160) return clean.slice(0, 157).trim() + '...';
  if (clean.length < 110) return `${clean} Calculations run locally in your browser with no server uploads.`;
  return clean;
}
