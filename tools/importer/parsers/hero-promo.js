/* eslint-disable */
/* global WebImporter */
/**
 * Parser for variant: hero-promo
 * Base block: hero
 * Source: https://www.citi.com/ (selector: #HP24_CostcoC_App_STD_Fave)
 * Content model: hero - Row 2: background/hero image; Row 3: heading + subheading + CTA
 * Generated: 2026-06-10
 */
export default function parse(element, { document }) {
  // --- INPUT EXTRACTION (validated against source.html) ---

  // Heading: <p class="heading-title">. Query each candidate in priority order
  // (querySelector with a comma-list returns the first match in DOM order, which
  // would wrongly pick the SEO-hidden <h1>Citi</h1> that precedes the real
  // heading). The seo-hidden block is explicitly excluded.
  let heading = element.querySelector('.heading-title, [class*="heading-title"]');
  if (!heading) {
    heading = [...element.querySelectorAll('h1, h2')]
      .find((h) => !h.closest('.seo-hidden') && (h.textContent || '').trim().toLowerCase() !== 'citi');
  }

  // Subheading: <p class="introText">. Fallback to other intro/lead paragraphs.
  const subheading = element.querySelector('.introText, [class*="introText"], [class*="subtitle"]');

  // Hero/foreground image: product card art in .cardArtImage, fallback to the
  // mobile hero image column, then any product-image in the block.
  const heroImage = element.querySelector(
    '.cardArtImage img, .heroImage-mobileView img, img.product-image, img[class*="product-image"]',
  );

  // Primary CTA. The source renders the CTA as a <button> ("Apply Now"); the
  // associated destination is the application <a href> wrapping the product
  // images. Build a real anchor for the CTA so it imports as a link.
  const ctaButton = element.querySelector(
    '.pdpBypass button.cds-cta-primary, button.cds-cta-primary, .pdpBypass button.cds-cta',
  );
  const ctaHrefAnchor = element.querySelector('a[href*="/cards/application"], a[href^="http"]');

  let ctaLink = null;
  if (ctaButton) {
    // Prefer the visible button label, stripping any ada-hidden helper text.
    const labelNode = ctaButton.cloneNode(true);
    labelNode.querySelectorAll('.ada-hidden').forEach((n) => n.remove());
    const ctaText = (labelNode.textContent || '').trim();
    const ctaHref = ctaHrefAnchor ? ctaHrefAnchor.getAttribute('href') : null;
    if (ctaText && ctaHref) {
      ctaLink = document.createElement('a');
      ctaLink.setAttribute('href', ctaHref);
      ctaLink.textContent = ctaText;
    }
  } else if (ctaHrefAnchor && (ctaHrefAnchor.textContent || '').trim()) {
    // Fallback: a hero variant that already uses a text anchor as its CTA.
    ctaLink = ctaHrefAnchor;
  }

  // --- OUTPUT STRUCTURE (matches hero content model) ---
  const cells = [];

  // Row 2: hero image (optional - only if present)
  if (heroImage) {
    cells.push([heroImage]);
  }

  // Row 3: heading + subheading + CTA combined in one content cell
  const contentCell = [];
  if (heading) contentCell.push(heading);
  if (subheading) contentCell.push(subheading);
  if (ctaLink) contentCell.push(ctaLink);
  if (contentCell.length) {
    cells.push(contentCell);
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'hero-promo', cells });
  element.replaceWith(block);
}
