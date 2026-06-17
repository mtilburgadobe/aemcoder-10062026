/* eslint-disable */
/* global WebImporter */
/**
 * Parser for cards-resource.
 * Base block: cards
 * Source: https://www.citi.com/banking/personal-banking-guide/... (article-guide template)
 *   Selectors: .ckc-column-control-icon-text-tile, .citi-column-control__grid
 * Generated: 2026-06-17.
 *
 * Content model: icon-led "Additional Resources" related-links grid.
 *   One row per card, 2 columns each:
 *     [ icon image | linked heading (preserve <a>), description ]
 *   NO category label / eyebrow, NO CTA button (unlike cards-promo).
 *
 * Source notes (validated against source.html):
 * - Each card is an `li.citi-column-control__grid__cell` inside the
 *   `ul.citi-column-control__grid__row` of the `.citi-column-control__grid`.
 * - Icon image: `img.citi-icon-text-tile-image-tile` inside
 *   `.citi-icon-text-tile__image-wrapper`.
 * - Linked heading: `.citi-icon-text-tile-heading h3` containing an `<a href>`.
 * - Description: `.citi-icon-text-tile-description` holds one or more `<p>`.
 *   The first paragraph is often an empty `&nbsp;` spacer — skip blank paragraphs.
 * - Each card carries a "Default state" and a "Hovering state" region; the
 *   hovering region is empty here, so scoping to the heading/description inside
 *   the card is sufficient.
 */
export default function parse(element, { document }) {
  const cells = [];
  // Build one row per resource card (icon image | linked heading + description).

  // The matched element may be the outer wrapper (.ckc-column-control-icon-text-tile)
  // or the grid itself (.citi-column-control__grid). Resolve cards either way.
  const cards = [...element.querySelectorAll('li.citi-column-control__grid__cell')]
    .filter((card) => card.querySelector('.citi-icon-text-tile-heading, .citi-icon-text-tile-image-tile'));

  cards.forEach((card) => {
    // --- Icon image column ---
    const img = card.querySelector('.citi-icon-text-tile__image-wrapper img, img.citi-icon-text-tile-image-tile');

    // --- Content column: linked heading + description ---
    const contentCell = [];

    // Linked heading — preserve the <a> link inside the heading.
    const heading = card.querySelector('.citi-icon-text-tile-heading h3, .citi-icon-text-tile-heading');
    if (heading) contentCell.push(heading);

    // Description — keep only non-empty paragraphs (drop &nbsp; spacers).
    const descriptionWrapper = card.querySelector('.citi-icon-text-tile-description');
    if (descriptionWrapper) {
      const paragraphs = [...descriptionWrapper.querySelectorAll('p')]
        .filter((p) => p.textContent.replace(/ /g, ' ').trim().length > 0);
      paragraphs.forEach((p) => contentCell.push(p));
    }

    // Only emit a row if the card has meaningful content.
    if (img || contentCell.length) {
      cells.push([img || '', contentCell]);
    }
  });

  // Empty-block guard: if no cards resolved, leave the element's children in place.
  if (!cells.length) {
    element.replaceWith(...element.childNodes);
    return;
  }

  const block = WebImporter.Blocks.createBlock(document, { name: 'cards-resource', cells });
  element.replaceWith(block);
}
