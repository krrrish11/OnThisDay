import { loadSession } from './session.js';

// Shared by every page: the nav's account link shows "My notes" once you are signed in.
loadSession().then(({ user }) => {
  const slot = document.getElementById('navAccount');
  if (!slot || !user) return;
  const here = location.pathname === '/my-notes';
  const a = document.createElement('a');
  a.href = '/my-notes';
  a.textContent = 'My notes';
  a.title = `Signed in as ${user.username}`;
  if (here) a.setAttribute('aria-current', 'page');
  slot.replaceChildren(a);
});

// Mobile menu, and Esc to close it (or to clear and leave a search box).
const btn = document.getElementById('menuBtn');
const nav = document.getElementById('siteNav');
function setMenu(open) {
  if (!btn || !nav) return;
  nav.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', String(open));
}
btn?.addEventListener('click', () => setMenu(btn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (btn?.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    btn.focus();
    return;
  }
  const t = e.target;
  if (t?.matches?.('input[type="search"]')) {
    if (t.value) {
      t.value = '';
      t.dispatchEvent(new Event('input', { bubbles: true }));
    } else t.blur();
  }
});
nav?.addEventListener('click', (e) => e.target.closest('a') && setMenu(false));
