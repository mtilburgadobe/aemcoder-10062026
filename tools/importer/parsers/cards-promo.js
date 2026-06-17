/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-promo.
 * Base block: cards
 * Source: https://www.citi.com/ (selector: app-three-up-reskin)
 * Generated: 2026-06-10.
 *
 * Content model: one row per card, 2 columns each
 *   [ image | category label (eyebrow), heading, description, CTA(s) ]
 *
 * Source notes (validated against source.html):
 * - Each card is a `cds-column` element.
 * - Eyebrow/category label: first `app-reskin-copy p.eyebrow` (outside `.card-content`).
 * - Image: `app-reskin-image img`, wrapped in an `<a href>` that holds the real destination.
 * - Heading: `.card-content h2.headline`.
 * - Description: `.card-content p.description`.
 * - CTAs are rendered as `<button>` elements (no href). The real destination lives on the
 *   image's wrapping `<a href>`, so we synthesize real `<a>` links from that href plus the
 *   button label text. The ada-hidden `<span>` inside each button is screen-reader-only
 *   duplicate markup and is excluded.
 */
export default function parse(element, { document }) {
  const cells = [];

  // Each promotional card is a cds-column. The source also contains sibling
  // cds-column elements that hold only a duplicate CTA button (responsive/modal
  // variants) with no heading or image — skip those so we emit exactly one row
  // per real card.
  const cards = [...element.querySelectorAll(':scope .row > cds-column, :scope cds-column')]
    .filter((card) => card.querySelector('.card-content h2, h2.headline, app-reskin-image img'));

  cards.forEach((card) => {
    // --- Image column ---
    const img = card.querySelector('app-reskin-image img, .reskin-image-container img');

    // Destination URL: the image is wrapped in the card's primary link.
    const destAnchor = card.querySelector('app-reskin-image a[href], .reskin-image-container a[href]');
    const destHref = destAnchor ? destAnchor.getAttribute('href') : null;

    // --- Content column ---
    const contentCell = [];

    // Category label / eyebrow (lives in the first app-reskin-copy, before card-content).
    const eyebrow = card.querySelector('.reskin-copy p.eyebrow, p.eyebrow');
    if (eyebrow) contentCell.push(eyebrow);

    // Heading.
    const heading = card.querySelector('.card-content h2.headline, .card-content h2, h2.headline');
    if (heading) contentCell.push(heading);

    // Description.
    const description = card.querySelector('.card-content p.description, .card-content p, p.description');
    if (description) contentCell.push(description);

    // CTAs: rendered as <button> elements inside app-reskin-cta. Convert to real links
    // using the card destination href + the visible button label.
    const ctaButtons = card.querySelectorAll('app-reskin-cta button');
    ctaButtons.forEach((btn) => {
      // The visible label is the button's direct text (the ada-hidden span is SR-only).
      const adaHidden = btn.querySelector('.ada-hidden');
      if (adaHidden) adaHidden.remove();
      const label = btn.textContent.replace(/\s+/g, ' ').trim();
      if (!label) return;

      if (destHref) {
        const link = document.createElement('a');
        link.href = destHref;
        link.textContent = label;
        contentCell.push(link);
      } else {
        contentCell.push(label);
      }
    });

    cells.push([img || '', contentCell]);
  });

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-promo', cells });
  element.replaceWith(block);
}
