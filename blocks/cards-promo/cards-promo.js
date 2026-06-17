import { createOptimizedPicture } from '../../scripts/aem.js';

export default function decorate(block) {
  /* change to ul, li */
  const ul = document.createElement('ul');
  [...block.children].forEach((row) => {
    const li = document.createElement('li');
    while (row.firstElementChild) li.append(row.firstElementChild);
    [...li.children].forEach((div) => {
      if (div.children.length === 1 && div.querySelector('picture')) {
        div.className = 'cards-promo-card-image';
      } else {
        div.className = 'cards-promo-card-body';
        // First short paragraph (before the heading) is the eyebrow/category label.
        const heading = div.querySelector('h1, h2, h3, h4, h5, h6');
        const firstP = div.querySelector('p');
        // The eyebrow is a short paragraph that appears before the heading.
        if (heading && firstP) {
          const kids = [...div.children];
          if (kids.indexOf(firstP) < kids.indexOf(heading)) {
            firstP.classList.add('cards-promo-eyebrow');
          }
        }
        // Standalone links become CTAs. The first is a solid button (primary);
        // any additional CTA renders as an underlined link (secondary), matching
        // the live site's two-CTA cards.
        const ctaWraps = [];
        div.querySelectorAll('p > a').forEach((a) => {
          const p = a.closest('p');
          if (p.textContent.trim() === a.textContent.trim()) {
            p.classList.add('cards-promo-cta-wrap');
            a.classList.add('cards-promo-cta');
            a.classList.add(ctaWraps.length === 0 ? 'cards-promo-cta-primary' : 'cards-promo-cta-secondary');
            ctaWraps.push(p);
          }
        });
        // Group the CTAs into one row so a secondary link sits to the right of
        // the primary button (matches the live site).
        if (ctaWraps.length) {
          const group = document.createElement('div');
          group.className = 'cards-promo-cta-group';
          ctaWraps[0].before(group);
          ctaWraps.forEach((wrap) => group.append(wrap));
        }
      }
    });
    ul.append(li);
  });
  ul.querySelectorAll('picture > img').forEach((img) => {
    const optimizedPic = createOptimizedPicture(img.src, img.alt, false, [{ width: '750' }]);
    img.closest('picture').replaceWith(optimizedPic);
  });
  block.textContent = '';
  block.append(ul);
}
