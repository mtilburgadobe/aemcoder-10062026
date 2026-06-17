/* eslint-disable */
/* global WebImporter */
/**
 * Parser for columns-promo.
 * Base block: columns (two columns).
 * Source: https://www.citi.com/ (Citi homepage)
 * Instances: #mpc_citicom_may2016, #DC_HP_B_M17_LM_0125_2PCT, #HP24_Cnt_LRN_LAM_SvgsHab
 *
 * Target structure (per authoring-analysis content model):
 *   columns (two columns) - 1 row, 2 columns.
 *   Column order varies per instance:
 *     [image | heading, paragraph, CTA]  OR  [heading, paragraph, CTA | image]
 *
 * Source notes (validated against migration-work/block-context/columns-promo/source.html):
 *   - Each side lives in a `cds-column` element inside `.row` / `cds-row`.
 *   - Image side: app-reskin-image > .reskin-image-container > a > img.
 *   - Content side: app-reskin-copy (p.eyebrow, h2.headline, p.description) + app-reskin-cta > button.
 *   - The CTA is rendered as a <button> with no href; the real destination href lives on the
 *     image's wrapping <a>. We synthesize a proper <a> CTA from the button label + image link href.
 *   Generated: 2026-06-10
 */
export default function parse(element, { document }) {
  // Collect the two TOP-LEVEL column containers in DOM order so column ordering is
  // preserved per instance (image-first vs content-first).
  // Important: only the outer row's direct columns — never CTA/nested cds-column
  // elements deeper in the tree (those would create spurious extra columns).
  const outerRow = element.querySelector(':scope cds-row > .row, :scope > .row') || element;
  let columns = Array.from(outerRow.children).filter(
    (child) => child.matches('cds-column, [class*="col-"], [class*="column"]'),
  );

  // Fallback: if no recognizable column children, treat all direct children of the
  // inner row as columns.
  if (!columns.length) {
    const innerRow = element.querySelector('.row') || element;
    columns = Array.from(innerRow.children);
  }

  // Resolve the destination href for the promo (used to build a real CTA anchor).
  const linkEl = element.querySelector('a[href]');
  const href = linkEl ? linkEl.getAttribute('href') : null;

  // Build the cell content for a single column based on what it contains.
  const buildColumnCell = (col) => {
    const cell = [];

    // Image column
    const img = col.querySelector('img');
    if (img && !col.querySelector('.headline, h1, h2, h3, .description, .eyebrow')) {
      cell.push(img);
      return cell;
    }

    // Content column: eyebrow, heading, description, CTA
    const eyebrow = col.querySelector('.eyebrow');
    if (eyebrow) cell.push(eyebrow);

    const heading = col.querySelector('h1, h2, h3, .headline');
    if (heading) cell.push(heading);

    const description = col.querySelector('p.description, .description, p:not(.eyebrow)');
    if (description) cell.push(description);

    // CTA: prefer an existing anchor; otherwise synthesize one from the button label + promo href.
    const ctaAnchor = col.querySelector('a[href]');
    if (ctaAnchor) {
      cell.push(ctaAnchor);
    } else {
      const button = col.querySelector('button, .cds-button, [class*="btn"]');
      if (button) {
        const label = (button.childNodes[0] && button.childNodes[0].textContent
          ? button.childNodes[0].textContent
          : button.textContent).trim();
        if (href) {
          const a = document.createElement('a');
          a.setAttribute('href', href);
          a.textContent = label || 'Learn More';
          cell.push(a);
        } else if (label) {
          cell.push(label);
        }
      }
    }

    // If the column contained an image alongside content, keep it too (defensive).
    if (img && cell.indexOf(img) === -1) cell.unshift(img);

    return cell;
  };

  // Keep only columns that actually carry content (skip empty/spacer columns).
  const contentColumns = columns.filter((col) => col.querySelector('img, .headline, h1, h2, h3, .description, .eyebrow, button, a[href]'));

  const rowCells = contentColumns.map((col) => buildColumnCell(col)).filter((c) => c.length);

  const cells = [rowCells];

  const block = WebImporter.Blocks.createBlock(document, { name: 'columns-promo', cells });
  element.replaceWith(block);
}
