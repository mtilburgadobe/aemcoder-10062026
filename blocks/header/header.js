import { getMetadata } from '../../scripts/aem.js';

const isDesktop = window.matchMedia('(min-width: 900px)');

/**
 * Fetch the nav fragment HTML. Tries the local content path first (aem up /
 * localhost), then the metadata-driven path for DA/EDS production.
 */
async function fetchNavHtml() {
  let resp = await fetch('/content/nav.plain.html');
  if (!resp.ok) {
    const navMeta = getMetadata('nav');
    const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
    resp = await fetch(`${navPath}.plain.html`);
  }
  if (!resp.ok) return null;
  const html = await resp.text();
  const tmp = document.createElement('div');
  tmp.innerHTML = html;
  return tmp;
}

/** Close all open megamenu panels. */
function closeAllPanels(navMain) {
  navMain.querySelectorAll('.nav-megamenu-trigger[aria-expanded="true"]').forEach((t) => {
    t.setAttribute('aria-expanded', 'false');
  });
}

/**
 * Build a primary nav item that opens a two-column megamenu panel.
 * Source <li> shape: <p>Label</p><ul>category links</ul><p>Quick Links</p><ul>icon links</ul>
 */
function buildMegamenuItem(sourceLi) {
  const blocks = [...sourceLi.children];
  const label = blocks[0] ? blocks[0].textContent.trim() : '';
  const categoryUl = blocks[1] && blocks[1].tagName === 'UL' ? blocks[1] : null;
  const quickHeading = blocks[2] ? blocks[2].textContent.trim() : '';
  const quickUl = blocks[3] && blocks[3].tagName === 'UL' ? blocks[3] : null;

  const li = document.createElement('li');
  li.className = 'nav-megamenu';

  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'nav-megamenu-trigger';
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-haspopup', 'true');
  trigger.textContent = label;
  li.append(trigger);

  const panel = document.createElement('div');
  panel.className = 'nav-megamenu-panel';
  panel.setAttribute('role', 'menu');
  panel.dataset.depth = '0';

  // Mobile-only back header (arrow + category title) — hidden on desktop via CSS.
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'nav-megamenu-back';
  back.setAttribute('aria-label', `Back from ${label}`);
  back.textContent = label;
  back.addEventListener('click', (e) => {
    e.stopPropagation();
    trigger.setAttribute('aria-expanded', 'false');
  });
  panel.append(back);

  if (categoryUl) {
    const col = document.createElement('div');
    col.className = 'nav-megamenu-categories';
    col.append(categoryUl.cloneNode(true));
    panel.append(col);
  }

  if (quickUl) {
    const col = document.createElement('div');
    col.className = 'nav-megamenu-quicklinks';
    if (quickHeading) {
      const h = document.createElement('p');
      h.className = 'nav-megamenu-quicklinks-heading';
      h.textContent = quickHeading;
      col.append(h);
    }
    col.append(quickUl.cloneNode(true));
    panel.append(col);
  }

  li.append(panel);

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = trigger.getAttribute('aria-expanded') === 'true';
    closeAllPanels(trigger.closest('.nav-main'));
    trigger.setAttribute('aria-expanded', open ? 'false' : 'true');
  });

  return li;
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const fragment = await fetchNavHtml();
  block.textContent = '';
  if (!fragment) return;

  const sections = [...fragment.children].filter((c) => c.tagName === 'DIV');
  const [brandSrc, utilitySrc, mainSrc, toolsSrc] = sections;

  const nav = document.createElement('nav');
  nav.id = 'nav';
  nav.setAttribute('aria-label', 'Main');

  // --- Brand (logo + FDIC line) ---
  const brand = document.createElement('div');
  brand.className = 'nav-brand';
  if (brandSrc) while (brandSrc.firstChild) brand.append(brandSrc.firstChild);

  // --- Utility row (ATM / ESPAÑOL) ---
  const utility = document.createElement('div');
  utility.className = 'nav-utility';
  if (utilitySrc) while (utilitySrc.firstChild) utility.append(utilitySrc.firstChild);

  // --- Main nav (megamenu triggers) ---
  const main = document.createElement('div');
  main.className = 'nav-main';
  const mainList = document.createElement('ul');
  mainList.className = 'nav-main-list';
  if (mainSrc) {
    const srcList = mainSrc.querySelector(':scope > ul');
    if (srcList) {
      [...srcList.children].forEach((li) => {
        if (li.querySelector(':scope > ul')) {
          mainList.append(buildMegamenuItem(li));
        } else {
          const plain = document.createElement('li');
          plain.append(...li.childNodes);
          mainList.append(plain);
        }
      });
    }
  }
  // Mobile-only: surface the utility links (ATM / ESPAÑOL) inside the drawer
  // list, matching the live Citi mobile menu. Hidden on desktop via CSS.
  if (utilitySrc || utility.querySelector('a')) {
    utility.querySelectorAll('a').forEach((a) => {
      const li = document.createElement('li');
      li.className = 'nav-mobile-only';
      li.append(a.cloneNode(true));
      mainList.append(li);
    });
  }

  main.append(mainList);

  // --- Tools (Open an Account + How can we help search) ---
  const tools = document.createElement('div');
  tools.className = 'nav-tools';
  if (toolsSrc) {
    const toolItems = toolsSrc.querySelectorAll(':scope > ul > li');
    toolItems.forEach((li) => {
      const a = li.querySelector('a');
      if (!a) return;
      const label = a.textContent.trim();
      if (/help/i.test(label)) {
        // Search control built in JS (not in the fragment)
        const form = document.createElement('form');
        form.className = 'nav-search';
        form.action = a.getAttribute('href');
        form.method = 'get';
        const input = document.createElement('input');
        input.type = 'search';
        input.name = 'q';
        input.setAttribute('aria-label', 'Search Citi');
        input.placeholder = 'How can we help?';
        const submit = document.createElement('button');
        submit.type = 'submit';
        submit.className = 'nav-search-submit';
        submit.setAttribute('aria-label', 'Search');
        form.append(input, submit);
        tools.append(form);
      } else {
        a.classList.add('nav-cta');
        tools.append(a);
      }
    });
  }

  // --- Hamburger (mobile) ---
  const hamburger = document.createElement('button');
  hamburger.type = 'button';
  hamburger.className = 'nav-hamburger';
  hamburger.setAttribute('aria-controls', 'nav');
  hamburger.setAttribute('aria-label', 'Open navigation');
  hamburger.setAttribute('aria-expanded', 'false');
  hamburger.innerHTML = '<span class="nav-hamburger-icon"></span>';

  const topBar = document.createElement('div');
  topBar.className = 'nav-top';
  topBar.append(brand, utility, hamburger);

  const mainBar = document.createElement('div');
  mainBar.className = 'nav-bar';
  mainBar.append(main, tools);

  nav.append(topBar, mainBar);

  function setMenu(open) {
    nav.classList.toggle('nav-open', open);
    hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    hamburger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.style.overflowY = open && !isDesktop.matches ? 'hidden' : '';
  }
  hamburger.addEventListener('click', () => setMenu(!nav.classList.contains('nav-open')));

  // Close megamenu panels on outside click / escape.
  document.addEventListener('click', (e) => {
    if (!nav.contains(e.target)) closeAllPanels(main);
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Escape') {
      closeAllPanels(main);
      if (!isDesktop.matches) setMenu(false);
    }
  });

  // Reset state when crossing the desktop/mobile breakpoint.
  isDesktop.addEventListener('change', () => {
    closeAllPanels(main);
    setMenu(false);
  });

  const navWrapper = document.createElement('div');
  navWrapper.className = 'nav-wrapper';
  navWrapper.append(nav);
  block.append(navWrapper);
}
