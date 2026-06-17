/**
 * Builds the front-end-only Sign On box shown on the right of the hero,
 * matching the live Citi.com homepage. No backend: form submission is
 * prevented and the fields/links are non-functional.
 */
function buildSignOnBox() {
  const aside = document.createElement('aside');
  aside.className = 'hero-promo-signon';
  aside.innerHTML = `
    <form class="hero-promo-signon-form">
      <div class="hero-promo-fields">
        <div class="hero-promo-field">
          <label for="hero-promo-userid">User ID</label>
          <input type="text" id="hero-promo-userid" name="userid" placeholder="User ID" autocomplete="username">
        </div>
        <div class="hero-promo-field">
          <label for="hero-promo-password">Password</label>
          <div class="hero-promo-password-wrap">
            <input type="password" id="hero-promo-password" name="password" placeholder="Password" autocomplete="current-password">
            <button type="button" class="hero-promo-show-password" aria-label="Show Password">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
                <path fill="currentColor" d="M12 5c-5 0-9.27 3.11-11 7.5C2.73 16.89 7 20 12 20s9.27-3.11 11-7.5C21.27 8.11 17 5 12 5zm0 12.5a5 5 0 1 1 0-10 5 5 0 0 1 0 10zm0-8a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <label class="hero-promo-remember">
        <input type="checkbox" name="remember">
        <span>Remember User ID</span>
      </label>
      <button type="submit" class="hero-promo-signon-btn">Sign On</button>
      <div class="hero-promo-signon-links">
        <span class="hero-promo-link-group">
          <a href="#">Register</a> / <a href="#">Activate</a>
        </span>
        <span class="hero-promo-link-group">
          Forgot <a href="#">User ID</a> or <a href="#">Password</a>
        </span>
      </div>
    </form>
    <button type="button" class="hero-promo-passwordless">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M3 3h8v8H3V3zm2 2v4h4V5H5zm8-2h8v8h-8V3zm2 2v4h4V5h-4zM3 13h8v8H3v-8zm2 2v4h4v-4H5zm13-2h3v2h-3v-2zm0 4h3v2h-3v-2zm-5-4h3v3h-2v-1h-1v-2zm0 5h2v3h-2v-3z"/>
      </svg>
      <span>Passwordless Sign On</span>
    </button>
  `;
  aside.querySelector('form').addEventListener('submit', (e) => e.preventDefault());
  const pwInput = aside.querySelector('#hero-promo-password');
  const toggle = aside.querySelector('.hero-promo-show-password');
  toggle.addEventListener('click', () => {
    const show = pwInput.type === 'password';
    pwInput.type = show ? 'text' : 'password';
    toggle.setAttribute('aria-label', show ? 'Hide Password' : 'Show Password');
  });
  return aside;
}

export default function decorate(block) {
  if (!block.querySelector(':scope > div:first-child picture')) {
    block.classList.add('no-image');
  }
  block.append(buildSignOnBox());
}
