/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Citi section breaks and section metadata.
 *
 * Runs in afterTransform, AFTER the block parsers have replaced the original
 * Citi DOM (e.g. #mpc_citicom_may2016) with generated block <table>s. Because
 * those original selectors no longer exist at this point, we cannot locate
 * sections by the template selectors. Instead we operate on the generated
 * block tables themselves:
 *
 *   1. Find every generated block table (hero-promo, cards-promo, columns-promo)
 *      by the block name in its header row.
 *   2. Hoist each table to be a direct child of <body>/main, in document order.
 *   3. Insert an <hr> section break between consecutive blocks.
 *   4. Insert a "Section Metadata" block (style: accent) after the block whose
 *      template section declares a style.
 *
 * This guarantees the saved markdown has blank-line/`---` separated tables so
 * md2da converts each into its own block, instead of gluing them into one blob.
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

// Block names produced by the parsers (see tools/importer/parsers/*.js).
const BLOCK_NAMES = ['hero-promo', 'cards-promo', 'columns-promo'];

function normalizeName(text) {
  return (text || '').trim().toLowerCase().replace(/\s+/g, '-');
}

/**
 * Return the block name of a generated block table, or null if the table is not
 * a recognised generated block. WebImporter.Blocks.createBlock emits a <table>
 * whose first row's first cell holds the block name.
 */
function blockNameOf(table) {
  const firstCell = table.querySelector('tr > td, tr > th');
  if (!firstCell) return null;
  const name = normalizeName(firstCell.textContent);
  return BLOCK_NAMES.includes(name) ? name : null;
}

export default function transform(hookName, element, payload) {
  if (hookName !== TransformHook.afterTransform) return;

  const doc = element.ownerDocument;
  const sections = (payload && payload.template && payload.template.sections) || [];

  // Collect generated block tables in document order.
  const allTables = Array.from(element.querySelectorAll('table'));
  const blockTables = allTables
    .map((table) => ({ table, name: blockNameOf(table) }))
    .filter((entry) => entry.name);

  if (blockTables.length === 0) return;

  // Map each section (in order) to a style, so we can attach Section Metadata to
  // the matching block by position. sections[] and blockTables[] are 1:1 and in
  // the same order (template authored top-to-bottom).
  const sectionStyles = sections.map((s) => s.style || null);

  // Hoist tables to top level (direct children of element/main) in order,
  // separated by <hr>, and append Section Metadata where a style is declared.
  blockTables.forEach((entry, index) => {
    const { table } = entry;

    // Section break before every block except the first.
    if (index > 0) {
      element.appendChild(doc.createElement('hr'));
    }

    // Move the block table to the end of main (detaches it from any nested
    // Angular wrapper it was parsed inside of).
    element.appendChild(table);

    // Section Metadata block when this section declares a style.
    const style = sectionStyles[index];
    if (style) {
      const metadataBlock = WebImporter.Blocks.createBlock(doc, {
        name: 'Section Metadata',
        cells: { style },
      });
      element.appendChild(metadataBlock);
    }
  });
}
