/* eslint-disable */
/* global WebImporter */

// PARSER IMPORTS
import heroPromoParser from './parsers/hero-promo.js';
import cardsPromoParser from './parsers/cards-promo.js';
import columnsPromoParser from './parsers/columns-promo.js';

// TRANSFORMER IMPORTS
import citiCleanupTransformer from './transformers/citi-cleanup.js';
import citiSectionsTransformer from './transformers/citi-sections.js';

// PAGE TEMPLATE CONFIGURATION - Embedded from page-templates.json
const PAGE_TEMPLATE = {
  name: 'homepage',
  description: 'Citi homepage with hero, product/service promos, and informational sections',
  urls: [
    'https://www.citi.com/'
  ],
  blocks: [
    {
      name: 'hero-promo',
      instances: ['#HP24_CostcoC_App_STD_Fave']
    },
    {
      name: 'cards-promo',
      instances: ['app-three-up-reskin']
    },
    {
      name: 'columns-promo',
      instances: ['#mpc_citicom_may2016', '#DC_HP_B_M17_LM_0125_2PCT', '#HP24_Cnt_LRN_LAM_SvgsHab']
    }
  ],
  sections: [
    {
      id: 'section-1',
      name: 'Hero',
      selector: ['.heroReskinSection', '#HP24_CostcoC_App_STD_Fave'],
      style: null,
      blocks: ['hero-promo'],
      defaultContent: []
    },
    {
      id: 'section-2',
      name: 'Three-up promo cards',
      selector: 'app-three-up-reskin',
      style: null,
      blocks: ['cards-promo'],
      defaultContent: []
    },
    {
      id: 'section-3',
      name: 'Choose the right card',
      selector: '#mpc_citicom_may2016',
      style: 'accent',
      blocks: ['columns-promo'],
      defaultContent: []
    },
    {
      id: 'section-4',
      name: 'Earn 2% Cash Back',
      selector: '#DC_HP_B_M17_LM_0125_2PCT',
      style: null,
      blocks: ['columns-promo'],
      defaultContent: []
    },
    {
      id: 'section-5',
      name: 'Money Goals',
      selector: '#HP24_Cnt_LRN_LAM_SvgsHab',
      style: null,
      blocks: ['columns-promo'],
      defaultContent: []
    }
  ]
};

// PARSER REGISTRY
const parsers = {
  'hero-promo': heroPromoParser,
  'cards-promo': cardsPromoParser,
  'columns-promo': columnsPromoParser,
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

  template.blocks.forEach((blockDef) => {
    blockDef.instances.forEach((selector) => {
      const elements = document.querySelectorAll(selector);
      if (elements.length === 0) {
        console.warn(`Block "${blockDef.name}" selector not found: ${selector}`);
      }
      elements.forEach((element) => {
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

    // 4. afterTransform cleanup + section breaks/metadata
    executeTransformers('afterTransform', main, payload);

    // 5. WebImporter built-in rules
    const hr = document.createElement('hr');
    main.appendChild(hr);
    WebImporter.rules.createMetadata(main, document);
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
