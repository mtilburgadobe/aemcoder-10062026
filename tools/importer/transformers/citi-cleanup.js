/* eslint-disable */
/* global WebImporter */

/**
 * Transformer: Citi site-wide cleanup.
 *
 * Removes non-authorable shell/chrome from the Angular-rendered Citi.com pages
 * so the import contains only authorable main content (hero promo, three-up
 * cards, columns promos). Every selector below was verified against
 * migration-work/cleaned.html — none are guessed.
 *
 * Hooks: beforeTransform removes blocking overlays/modals; afterTransform
 * removes global chrome (header, nav, search, sign-in, alerts, footer) and
 * strips runtime/tracking attributes.
 */
const TransformHook = { beforeTransform: 'beforeTransform', afterTransform: 'afterTransform' };

export default function transform(hookName, element, payload) {
  if (hookName === TransformHook.beforeTransform) {
    // Modals / dialogs / overlays that can block or pollute block parsing.
    // Found in cleaned.html: <citi-modal>, <cds-modal-dialog>, <citi-banner2>,
    // <cds-banner-alert>, <safemode-modal>, <mfa-modal>, <dialog id="ensModalWrapper">.
    WebImporter.DOMUtils.remove(element, [
      'citi-modal',
      'cds-modal-dialog',
      'safemode-modal',
      'mfa-modal',
      'dialog',
      'cds-banner-alert',
    ]);
  }

  if (hookName === TransformHook.afterTransform) {
    // Non-authorable global chrome. Selectors found in cleaned.html.
    WebImporter.DOMUtils.remove(element, [
      // Header / global navigation / search / utility chrome
      'citi-header',
      'header#ensTitle',
      'citi-navigation3',
      'citi-navigation',
      'citi-nav-search',
      'app-lob-menu',
      'citi-banner2',
      'citi-alerts',
      // Breadcrumb trail (auto-populated nav, not authorable article content)
      'citi-breadcrumb',
      'ckc-breadcrumb',
      '.citi-breadcrumb',
      '.ckc-breadcrumb',
      'nav[aria-label="breadcrumb" i]',
      // Article-page UI chrome: "Back to Top" control and a11y helper text
      '.back-to-top',
      '#a11y-message--new-window',
      'p.hidden',
      // Sign-in form (auto-populated in EDS, not authored on the page)
      'app-hero-signon-wrapper',
      'cds-signon2',
      'nga-login',
      // Footer family
      'citi-footer',
      'citi-footer-navigation',
      'citi-footer-sub-navigation',
      'citi-footer-disclaimer',
      'citi-sub-footer',
      'citi-social-media',
      // Cookie consent widget + notify banner + feedback button (not authorable)
      '#ensConsentWidget',
      '.consentWidget',
      '#ensNotifyBanner',
      '.ensNotifyBanner',
      '.QSIFeedbackButton',
      // App/session/runtime plumbing (non-content Angular hosts).
      // NOTE: do NOT remove 'cbol-core' — it is the Angular app root that wraps
      // ALL page content (header, main, footer). Removing it deletes the
      // authorable blocks too. We strip the chrome children individually above.
      'citi-session-handler',
      'citi-route-detector',
      'cbol-session',
      // Tracking pixels / sync beacons (not authorable imagery)
      '#rfuidsync',
      'img[src*="rfihub"]',
      'img[src*="futuristic-angles"]',
      // Embeds / non-authorable elements
      'iframe',
      'router-outlet',
      'link',
      'noscript',
    ]);

    // Strip tracking / Angular runtime attributes that would otherwise leak
    // into the imported markup.
    element.querySelectorAll('*').forEach((el) => {
      el.removeAttribute('onclick');
      el.removeAttribute('ng-version');
      el.removeAttribute('_nghost-ng-c');
      el.removeAttribute('_ngcontent-ng-c');
    });
  }
}
