export interface SchemaOptions {
  type: 'website' | 'tool' | 'hub' | 'article';
  title: string;
  description: string;
  url: string;
  category?: string;
  tags?: string[];
  features?: string[];
  datePublished?: string;
  dateModified?: string;
  howTo?: Array<{ name: string; text: string }>;
  faq?: Array<{ q: string; a: string }>;
  itemList?: Array<{ name: string; url: string; description?: string }>;
  breadcrumbs?: Array<{ name: string; url: string }>;
  inLanguage?: string;
  schemaMode?: 'full' | 'breadcrumb-only';
}

export function generateJsonLd(options: SchemaOptions) {
  const baseUrl = 'https://toolkitgen.com';
  const defaultImage = {
    '@type': 'ImageObject',
    url: `${baseUrl}/assets/og-home.jpg`,
    width: 1200,
    height: 630,
  };
  const orgSchema = {
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: 'Toolkit Gen',
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/assets/favicon/favicon-96x96.png`,
      width: 96,
      height: 96,
    },
    sameAs: [
      'https://x.com/toolkitgen',
      'https://www.instagram.com/toolkitgen/',
    ],
  };

  const graph: any[] = [orgSchema];
  const cleanTags = Array.isArray(options.tags)
    ? options.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];
  const cleanFeatures = Array.isArray(options.features)
    ? options.features.map((f) => String(f).trim()).filter(Boolean)
    : [];

  if (options.type === 'website') {
    graph.push({
      '@type': 'WebSite',
      '@id': `${baseUrl}/#website`,
      url: baseUrl,
      name: 'Toolkit Gen',
      description: options.description,
      inLanguage: options.inLanguage || 'en-US',
      dateModified: options.dateModified || '2026-12-24T00:00:00Z',
      publisher: { '@id': `${baseUrl}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${baseUrl}/?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    });
  }

  if (options.breadcrumbs && options.breadcrumbs.length > 0) {
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${options.url}#breadcrumbs`,
      itemListElement: options.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: b.url.startsWith('http') ? b.url : `${baseUrl}${b.url}`,
      })),
    });
  }

  if (options.type === 'hub') {
    const collectionNode: Record<string, any> = {
      '@type': 'CollectionPage',
      '@id': `${options.url}#collection`,
      name: options.title,
      description: options.description,
      url: options.url,
      inLanguage: options.inLanguage || 'en-US',
      dateModified: options.dateModified || '2026-12-24T00:00:00Z',
      isPartOf: { '@id': `${baseUrl}/#website` },
      publisher: { '@id': `${baseUrl}/#organization` },
    };

    if (options.itemList && options.itemList.length > 0) {
      const listId = `${options.url}#itemlist`;
      collectionNode.mainEntity = { '@id': listId };
      graph.push({
        '@type': 'ItemList',
        '@id': listId,
        name: options.title,
        numberOfItems: options.itemList.length,
        itemListElement: options.itemList.map((item, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          url: item.url.startsWith('http') ? item.url : `${baseUrl}${item.url}`,
          ...(item.description ? { description: item.description } : {}),
        })),
      });
    }

    graph.push(collectionNode);

    if (options.faq && options.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${options.url}#faq`,
        mainEntity: options.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }
  }

  if (options.type === 'article') {
    graph.push({
      '@type': ['Article', 'TechArticle'],
      '@id': `${options.url}#article`,
      headline: options.title,
      description: options.description,
      url: options.url,
      image: defaultImage,
      datePublished: options.datePublished || '2026-11-20T00:00:00Z',
      dateModified: options.dateModified || '2026-11-20T00:00:00Z',
      inLanguage: options.inLanguage || 'en-US',
      articleSection: options.category || 'Technical Guide',
      ...(cleanTags.length > 0 ? { keywords: cleanTags.join(', ') } : {}),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': options.url,
      },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['h1', '.callout-content'],
      },
      author: {
        '@type': 'Organization',
        name: 'Toolkit Gen Editorial Team',
        url: baseUrl,
      },
      publisher: { '@id': `${baseUrl}/#organization` },
    });

    if (options.faq && options.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${options.url}#faq`,
        mainEntity: options.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }
  }

  if (options.type === 'tool') {
    if (options.schemaMode === 'breadcrumb-only') {
      graph.push({
        '@type': 'WebPage',
        '@id': `${options.url}#webpage`,
        name: options.title,
        description: options.description,
        url: options.url,
        inLanguage: options.inLanguage || 'en-US',
        datePublished: options.datePublished || '2026-12-25T00:00:00Z',
        dateModified: options.dateModified || '2026-12-25T00:00:00Z',
        isPartOf: { '@id': `${baseUrl}/#website` },
        publisher: { '@id': `${baseUrl}/#organization` },
      });
      return {
        '@context': 'https://schema.org',
        '@graph': graph,
      };
    }

    graph.push({
      '@type': ['SoftwareApplication', 'WebApplication'],
      '@id': `${options.url}#webapp`,
      name: options.title,
      url: options.url,
      description: options.description,
      image: defaultImage,
      applicationCategory: options.category || 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript. Compatible with Chrome, Safari, Firefox, Edge.',
      inLanguage: options.inLanguage || 'en-US',
      isAccessibleForFree: true,
      isPartOf: { '@id': `${baseUrl}/#website` },
      creator: { '@id': `${baseUrl}/#organization` },
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      featureList: cleanFeatures.length > 0
        ? cleanFeatures
        : ['In-Browser Execution', 'Instant Processing', 'Offline Capable', 'Free to Use'],
      ...(cleanTags.length > 0 ? { keywords: cleanTags.join(', ') } : {}),
      softwareHelp: {
        '@type': 'CreativeWork',
        url: `${options.url}#tool-documentation-section`,
      },
      potentialAction: {
        '@type': 'UseAction',
        target: `${options.url}#tool-app-stage`,
      },
    });

    if (options.howTo && options.howTo.length > 0) {
      graph.push({
        '@type': 'HowTo',
        '@id': `${options.url}#howto`,
        name: `How to Use ${options.title}`,
        description: `Step-by-step guide to using ${options.title} in your web browser.`,
        step: options.howTo.map((step, idx) => ({
          '@type': 'HowToStep',
          position: idx + 1,
          name: step.name,
          text: step.text,
        })),
      });
    }

    if (options.faq && options.faq.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${options.url}#faq`,
        mainEntity: options.faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.a,
          },
        })),
      });
    }

    graph.push({
      '@type': ['Article', 'TechArticle'],
      '@id': `${options.url}#article`,
      headline: options.title,
      description: options.description,
      url: options.url,
      image: defaultImage,
      datePublished: options.datePublished || '2025-01-15T00:00:00Z',
      dateModified: options.dateModified || '2026-11-20T00:00:00Z',
      inLanguage: options.inLanguage || 'en-US',
      articleSection: options.category || 'Browser Utility',
      ...(cleanTags.length > 0 ? { keywords: cleanTags.join(', ') } : {}),
      about: {
        '@type': 'Thing',
        name: options.category || options.title,
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': options.url,
      },
      speakable: {
        '@type': 'SpeakableSpecification',
        cssSelector: ['#tool-header-block h1', '#tool-documentation-section .callout-content', '#tool-quick-specs'],
      },
      author: {
        '@type': 'Organization',
        name: 'Toolkit Gen Editorial Team',
        url: baseUrl,
      },
      publisher: { '@id': `${baseUrl}/#organization` },
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}
