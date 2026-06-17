/* eslint-disable */
var CustomImportScript = (() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // tools/importer/import-homepage.js
  var import_homepage_exports = {};
  __export(import_homepage_exports, {
    default: () => import_homepage_default
  });

  // tools/importer/parsers/hero-promo.js
  function parse(element, { document }) {
    let heading = element.querySelector('.heading-title, [class*="heading-title"]');
    if (!heading) {
      heading = [...element.querySelectorAll("h1, h2")].find((h) => !h.closest(".seo-hidden") && (h.textContent || "").trim().toLowerCase() !== "citi");
    }
    const subheading = element.querySelector('.introText, [class*="introText"], [class*="subtitle"]');
    const heroImage = element.querySelector(
      '.cardArtImage img, .heroImage-mobileView img, img.product-image, img[class*="product-image"]'
    );
    const ctaButton = element.querySelector(
      ".pdpBypass button.cds-cta-primary, button.cds-cta-primary, .pdpBypass button.cds-cta"
    );
    const ctaHrefAnchor = element.querySelector('a[href*="/cards/application"], a[href^="http"]');
    let ctaLink = null;
    if (ctaButton) {
      const labelNode = ctaButton.cloneNode(true);
      labelNode.querySelectorAll(".ada-hidden").forEach((n) => n.remove());
      const ctaText = (labelNode.textContent || "").trim();
      const ctaHref = ctaHrefAnchor ? ctaHrefAnchor.getAttribute("href") : null;
      if (ctaText && ctaHref) {
        ctaLink = document.createElement("a");
        ctaLink.setAttribute("href", ctaHref);
        ctaLink.textContent = ctaText;
      }
    } else if (ctaHrefAnchor && (ctaHrefAnchor.textContent || "").trim()) {
      ctaLink = ctaHrefAnchor;
    }
    const cells = [];
    if (heroImage) {
      cells.push([heroImage]);
    }
    const contentCell = [];
    if (heading) contentCell.push(heading);
    if (subheading) contentCell.push(subheading);
    if (ctaLink) contentCell.push(ctaLink);
    if (contentCell.length) {
      cells.push(contentCell);
    }
    const block = WebImporter.Blocks.createBlock(document, { name: "hero-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/cards-promo.js
  function parse2(element, { document }) {
    const cells = [];
    const cards = [...element.querySelectorAll(":scope .row > cds-column, :scope cds-column")].filter((card) => card.querySelector(".card-content h2, h2.headline, app-reskin-image img"));
    cards.forEach((card) => {
      const img = card.querySelector("app-reskin-image img, .reskin-image-container img");
      const destAnchor = card.querySelector("app-reskin-image a[href], .reskin-image-container a[href]");
      const destHref = destAnchor ? destAnchor.getAttribute("href") : null;
      const contentCell = [];
      const eyebrow = card.querySelector(".reskin-copy p.eyebrow, p.eyebrow");
      if (eyebrow) contentCell.push(eyebrow);
      const heading = card.querySelector(".card-content h2.headline, .card-content h2, h2.headline");
      if (heading) contentCell.push(heading);
      const description = card.querySelector(".card-content p.description, .card-content p, p.description");
      if (description) contentCell.push(description);
      const ctaButtons = card.querySelectorAll("app-reskin-cta button");
      ctaButtons.forEach((btn) => {
        const adaHidden = btn.querySelector(".ada-hidden");
        if (adaHidden) adaHidden.remove();
        const label = btn.textContent.replace(/\s+/g, " ").trim();
        if (!label) return;
        if (destHref) {
          const link = document.createElement("a");
          link.href = destHref;
          link.textContent = label;
          contentCell.push(link);
        } else {
          contentCell.push(label);
        }
      });
      cells.push([img || "", contentCell]);
    });
    const block = WebImporter.Blocks.createBlock(document, { name: "cards-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/parsers/columns-promo.js
  function parse3(element, { document }) {
    const outerRow = element.querySelector(":scope cds-row > .row, :scope > .row") || element;
    let columns = Array.from(outerRow.children).filter(
      (child) => child.matches('cds-column, [class*="col-"], [class*="column"]')
    );
    if (!columns.length) {
      const innerRow = element.querySelector(".row") || element;
      columns = Array.from(innerRow.children);
    }
    const linkEl = element.querySelector("a[href]");
    const href = linkEl ? linkEl.getAttribute("href") : null;
    const buildColumnCell = (col) => {
      const cell = [];
      const img = col.querySelector("img");
      if (img && !col.querySelector(".headline, h1, h2, h3, .description, .eyebrow")) {
        cell.push(img);
        return cell;
      }
      const eyebrow = col.querySelector(".eyebrow");
      if (eyebrow) cell.push(eyebrow);
      const heading = col.querySelector("h1, h2, h3, .headline");
      if (heading) cell.push(heading);
      const description = col.querySelector("p.description, .description, p:not(.eyebrow)");
      if (description) cell.push(description);
      const ctaAnchor = col.querySelector("a[href]");
      if (ctaAnchor) {
        cell.push(ctaAnchor);
      } else {
        const button = col.querySelector('button, .cds-button, [class*="btn"]');
        if (button) {
          const label = (button.childNodes[0] && button.childNodes[0].textContent ? button.childNodes[0].textContent : button.textContent).trim();
          if (href) {
            const a = document.createElement("a");
            a.setAttribute("href", href);
            a.textContent = label || "Learn More";
            cell.push(a);
          } else if (label) {
            cell.push(label);
          }
        }
      }
      if (img && cell.indexOf(img) === -1) cell.unshift(img);
      return cell;
    };
    const contentColumns = columns.filter((col) => col.querySelector("img, .headline, h1, h2, h3, .description, .eyebrow, button, a[href]"));
    const rowCells = contentColumns.map((col) => buildColumnCell(col)).filter((c) => c.length);
    const cells = [rowCells];
    const block = WebImporter.Blocks.createBlock(document, { name: "columns-promo", cells });
    element.replaceWith(block);
  }

  // tools/importer/transformers/citi-cleanup.js
  var TransformHook = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  function transform(hookName, element, payload) {
    if (hookName === TransformHook.beforeTransform) {
      WebImporter.DOMUtils.remove(element, [
        "citi-modal",
        "cds-modal-dialog",
        "safemode-modal",
        "mfa-modal",
        "dialog",
        "cds-banner-alert"
      ]);
    }
    if (hookName === TransformHook.afterTransform) {
      WebImporter.DOMUtils.remove(element, [
        // Header / global navigation / search / utility chrome
        "citi-header",
        "header#ensTitle",
        "citi-navigation3",
        "citi-nav-search",
        "app-lob-menu",
        "citi-banner2",
        "citi-alerts",
        // Sign-in form (auto-populated in EDS, not authored on the page)
        "app-hero-signon-wrapper",
        "cds-signon2",
        "nga-login",
        // Footer family
        "citi-footer",
        "citi-footer-navigation",
        "citi-footer-sub-navigation",
        "citi-footer-disclaimer",
        "citi-sub-footer",
        "citi-social-media",
        // Cookie consent widget + notify banner + feedback button (not authorable)
        "#ensConsentWidget",
        ".consentWidget",
        "#ensNotifyBanner",
        ".ensNotifyBanner",
        ".QSIFeedbackButton",
        // App/session/runtime plumbing (non-content Angular hosts).
        // NOTE: do NOT remove 'cbol-core' — it is the Angular app root that wraps
        // ALL page content (header, main, footer). Removing it deletes the
        // authorable blocks too. We strip the chrome children individually above.
        "citi-session-handler",
        "citi-route-detector",
        "cbol-session",
        // Tracking pixels / sync beacons (not authorable imagery)
        "#rfuidsync",
        'img[src*="rfihub"]',
        'img[src*="futuristic-angles"]',
        // Embeds / non-authorable elements
        "iframe",
        "router-outlet",
        "link",
        "noscript"
      ]);
      element.querySelectorAll("*").forEach((el) => {
        el.removeAttribute("onclick");
        el.removeAttribute("ng-version");
        el.removeAttribute("_nghost-ng-c");
        el.removeAttribute("_ngcontent-ng-c");
      });
    }
  }

  // tools/importer/transformers/citi-sections.js
  var TransformHook2 = { beforeTransform: "beforeTransform", afterTransform: "afterTransform" };
  var BLOCK_NAMES = ["hero-promo", "cards-promo", "columns-promo"];
  function normalizeName(text) {
    return (text || "").trim().toLowerCase().replace(/\s+/g, "-");
  }
  function blockNameOf(table) {
    const firstCell = table.querySelector("tr > td, tr > th");
    if (!firstCell) return null;
    const name = normalizeName(firstCell.textContent);
    return BLOCK_NAMES.includes(name) ? name : null;
  }
  function transform2(hookName, element, payload) {
    if (hookName !== TransformHook2.afterTransform) return;
    const doc = element.ownerDocument;
    const sections = payload && payload.template && payload.template.sections || [];
    const allTables = Array.from(element.querySelectorAll("table"));
    const blockTables = allTables.map((table) => ({ table, name: blockNameOf(table) })).filter((entry) => entry.name);
    if (blockTables.length === 0) return;
    const sectionStyles = sections.map((s) => s.style || null);
    blockTables.forEach((entry, index) => {
      const { table } = entry;
      if (index > 0) {
        element.appendChild(doc.createElement("hr"));
      }
      element.appendChild(table);
      const style = sectionStyles[index];
      if (style) {
        const metadataBlock = WebImporter.Blocks.createBlock(doc, {
          name: "Section Metadata",
          cells: { style }
        });
        element.appendChild(metadataBlock);
      }
    });
  }

  // tools/importer/import-homepage.js
  var PAGE_TEMPLATE = {
    name: "homepage",
    description: "Citi homepage with hero, product/service promos, and informational sections",
    urls: [
      "https://www.citi.com/"
    ],
    blocks: [
      {
        name: "hero-promo",
        instances: ["#HP24_CostcoC_App_STD_Fave"]
      },
      {
        name: "cards-promo",
        instances: ["app-three-up-reskin"]
      },
      {
        name: "columns-promo",
        instances: ["#mpc_citicom_may2016", "#DC_HP_B_M17_LM_0125_2PCT", "#HP24_Cnt_LRN_LAM_SvgsHab"]
      }
    ],
    sections: [
      {
        id: "section-1",
        name: "Hero",
        selector: [".heroReskinSection", "#HP24_CostcoC_App_STD_Fave"],
        style: null,
        blocks: ["hero-promo"],
        defaultContent: []
      },
      {
        id: "section-2",
        name: "Three-up promo cards",
        selector: "app-three-up-reskin",
        style: null,
        blocks: ["cards-promo"],
        defaultContent: []
      },
      {
        id: "section-3",
        name: "Choose the right card",
        selector: "#mpc_citicom_may2016",
        style: "accent",
        blocks: ["columns-promo"],
        defaultContent: []
      },
      {
        id: "section-4",
        name: "Earn 2% Cash Back",
        selector: "#DC_HP_B_M17_LM_0125_2PCT",
        style: null,
        blocks: ["columns-promo"],
        defaultContent: []
      },
      {
        id: "section-5",
        name: "Money Goals",
        selector: "#HP24_Cnt_LRN_LAM_SvgsHab",
        style: null,
        blocks: ["columns-promo"],
        defaultContent: []
      }
    ]
  };
  var parsers = {
    "hero-promo": parse,
    "cards-promo": parse2,
    "columns-promo": parse3
  };
  var transformers = [
    transform,
    ...PAGE_TEMPLATE.sections && PAGE_TEMPLATE.sections.length > 1 ? [transform2] : []
  ];
  function executeTransformers(hookName, element, payload) {
    const enhancedPayload = __spreadProps(__spreadValues({}, payload), {
      template: PAGE_TEMPLATE
    });
    transformers.forEach((transformerFn) => {
      try {
        transformerFn.call(null, hookName, element, enhancedPayload);
      } catch (e) {
        console.error(`Transformer failed at ${hookName}:`, e);
      }
    });
  }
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
            section: blockDef.section || null
          });
        });
      });
    });
    console.log(`Found ${pageBlocks.length} block instances on page`);
    return pageBlocks;
  }
  var import_homepage_default = {
    transform: (payload) => {
      const {
        document,
        url,
        html,
        params
      } = payload;
      const main = document.body;
      executeTransformers("beforeTransform", main, payload);
      const pageBlocks = findBlocksOnPage(document, PAGE_TEMPLATE);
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
      executeTransformers("afterTransform", main, payload);
      const hr = document.createElement("hr");
      main.appendChild(hr);
      WebImporter.rules.createMetadata(main, document);
      WebImporter.rules.transformBackgroundImages(main, document);
      WebImporter.rules.adjustImageUrls(main, url, params.originalURL);
      const path = WebImporter.FileUtils.sanitizePath(
        new URL(params.originalURL).pathname.replace(/\/$/, "").replace(/\.html$/, "") || "/index"
      );
      return [{
        element: main,
        path,
        report: {
          title: document.title,
          template: PAGE_TEMPLATE.name,
          blocks: pageBlocks.map((b) => b.name)
        }
      }];
    }
  };
  return __toCommonJS(import_homepage_exports);
})();
