/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import columnsPromoParser from './parsers/columns-promo.js';
import cardsResourceParser from './parsers/cards-resource.js';

// TRANSFORMER IMPORTS
import citiCleanupTransformer from './transformers/citi-cleanup.js';
import citiSectionsTransformer from './transformers/citi-sections.js';

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'article-guide',
  description: 'Citi banking/credit/loan how-to article pages with article body (default content), a mid-article promo banner, and a 3-up related-resources card row',
  urls: [
    'https://www.citi.com/banking/personal-banking-guide/basic-finance/5-tips-to-stick-to-your-budget'
  ],
  blocks: [
    {
      name: 'columns-promo',
      instances: ['.ckc-banner__container']
    },
    {
      name: 'cards-resource',
      instances: ['.ckc-column-control-icon-text-tile', '.citi-column-control__grid']
    }
  ]
};

// PARSER REGISTRY
const parsers = {
  'columns-promo': columnsPromoParser,
  'cards-resource': cardsResourceParser,
};

// TRANSFORMER REGISTRY
const transformers = [
  citiCleanupTransformer,
  ...(PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [citiSectionsTransformer] : []),
];

/**
 * Execute all page transformers for a specific hook
 */
function executeTransformers(hookName, element, payload) {
  const enhancedPayload = {
    ...payload,
    template: PAGE_TEMPLATE,
  };

  transformers.forEach((transformerFn) => {
    try {
      transformerFn.call(null, hookName, element, enhancedPayload);
    } catch (e) {
      console.error(`Transformer failed at ${hookName}:`, e);
    }
  });
}

/**
 * Find all blocks on the page based on the embedded template configuration
 */
function findBlocksOnPage(document, template) {
  const pageBlocks = [];
  const seen = new Set();

  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      elements.forEach((element) => {
        // Avoid double-processing the same element when multiple selectors
        // (e.g. nested wrapper + inner grid) match the same block.
        if ([...seen].some((s) => s.contains(element) || element.contains(s))) return;
        seen.add(element);
        pageBlocks.push({
          name: blockDef.name,
          selector,
          element,
          section: blockDef.section || null,
        });
      });
    });
  });

  console.log(`Found ${pageBlocks.length} block instances on page`);
  return pageBlocks;
}

export default {
  transform: (payload) => {
    const {
      document, url, html, params,
    } = payload;

    const main = document.body;

    // 1. beforeTransform cleanup
    executeTransformers('beforeTransform', main, payload);

    // 2. Find blocks on page
    const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);

    // 3. Parse each block
    pageBlocks.forEach((block) => {
      const parser = parsers[block.name];
      if (parser) {
        try {
          parser(block.element, { document, url, params });
        } catch (e) {
          console.error(`Failed to parse ${block.name} (${block.selector}):`, e);
        }
      } else {
        console.warn(`No parser found for block: ${block.name}`);
      }
    });

    // 4. afterTransform cleanup
    executeTransformers('afterTransform', main, payload);

    // 5. WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    const meta = WebImporter.rules.createMetadata(main, document);
    // Tag every article-guide page with a Template so the EDS body gets the
    // `article-guide` class (via decorateTemplateAndTheme) for scoped styling.
    if (meta && typeof meta.append === 'function') {
      const row = document.createElement('div');
      const k = document.createElement('div');
      k.textContent = 'Template';
      const v = document.createElement('div');
      v.textContent = 'article-guide';
      row.append(k, v);
      meta.append(row);
    }
    WebImporter.rules.transformBackgroundImages(main, document);
    WebImporter.rules.adjustImageUrls(main, url, params.originalURL);

    // 6. Generate sanitized path
    const path = WebImporter.FileUtils.sanitizePath(
      new URL(params.originalURL).pathname.replace(/\/$/, '').replace(/\.html$/, '') || '/index',
    );

    return [{
      element: main,
      path,
      report: {
        title: document.title,
        template: PAGE_TEMPLATE.name,
        blocks: pageBlocks.map((b) => b.name),
      },
    }];
  },
};
