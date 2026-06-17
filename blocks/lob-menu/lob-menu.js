// Inline SVG icons keyed by a normalized label, matching the live Citi.com
// line-of-business menu. Icons are simple line-style glyphs on a light-blue
// circular background (the circle is applied via CSS).
const ICONS = {
  'credit-cards': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="6" y1="14" x2="10" y2="14"/></svg>',
  'checking-accounts': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><line x1="6" y1="9" x2="14" y2="9"/><line x1="6" y1="13" x2="12" y2="13"/></svg>',
  mortgage: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7"/><path d="M6 10v9h12v-9"/><line x1="10" y1="19" x2="10" y2="14"/><line x1="14" y1="19" x2="14" y2="14"/></svg>',
  'personal-loans': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M14.5 9a2.5 2.5 0 0 0-2.5-1.5c-1.4 0-2.5.8-2.5 2s1.1 1.8 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2A2.5 2.5 0 0 1 9.5 15"/><line x1="12" y1="6" x2="12" y2="7.5"/><line x1="12" y1="16.5" x2="12" y2="18"/></svg>',
  'investing-options': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 13 2.5 2.5L16 9"/></svg>',
  'small-business': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5 11 4a1.5 1.5 0 0 1 2 0l7 5.5-1 1L12 6 5 10.5z"/><path d="M5 11v8h14v-8"/></svg>',
};

function normalize(text) {
  return text.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function iconFor(text) {
  const key = normalize(text);
  if (ICONS[key]) return ICONS[key];
  // Fuzzy fall-through for label variations (e.g. "Loans" vs "Personal Loans").
  if (key.includes('loan')) return ICONS['personal-loans'];
  if (key.includes('invest')) return ICONS['investing-options'];
  if (key.includes('checking') || key.includes('saving') || key.includes('bank')) return ICONS['checking-accounts'];
  if (key.includes('mortgage')) return ICONS.mortgage;
  if (key.includes('business')) return ICONS['small-business'];
  return ICONS['credit-cards'];
}

export default function decorate(block) {
  const ul = document.createElement('ul');
  ul.className = 'lob-menu-list';

  block.querySelectorAll('a').forEach((a) => {
    const li = document.createElement('li');
    const link = document.createElement('a');
    link.href = a.href;
    const label = a.textContent.trim();

    const icon = document.createElement('span');
    icon.className = 'lob-menu-icon';
    icon.innerHTML = iconFor(label);

    const text = document.createElement('span');
    text.className = 'lob-menu-label';
    text.textContent = label;

    link.append(icon, text);
    li.append(link);
    ul.append(li);
  });

  block.textContent = '';
  block.append(ul);
}
