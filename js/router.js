/** Điều hướng giữa các trang bằng #hash (#today, #review, #learn, #quiz, #cards, #kanji, #radicals, #grammar, #listen, #stats). */
(function (Minna) {
  'use strict';

  const DEFAULT_VIEW = 'today';
  const VIEWS = ['today', 'review', 'session', 'learn', 'quiz', 'cards', 'kanji', 'radicals', 'grammar', 'listen', 'stats'];
  let current = DEFAULT_VIEW;

  function resolve() {
    let name = (location.hash || '').slice(1) || DEFAULT_VIEW;
    if (!VIEWS.includes(name)) name = DEFAULT_VIEW;
    if (Minna.core.lang && !Minna.core.lang.isViewEnabled(name)) name = DEFAULT_VIEW;
    if (name === 'session' && !Minna.views.session.isActive()) name = DEFAULT_VIEW;
    return name;
  }

  function applyNavVisibility() {
    const lang = Minna.core.lang;
    if (!lang) return;
    document.querySelectorAll('nav a[data-view]').forEach((a) => {
      const enabled = lang.isViewEnabled(a.dataset.view);
      const target = a.closest('li') || a;
      target.hidden = !enabled;
      target.classList.toggle('hidden', !enabled);
    });
  }

  function show() {
    current = resolve();
    for (const name of VIEWS) {
      document.getElementById(`v-${name}`).classList.toggle('on', name === current);
    }
    const navTarget = current === 'session' ? Minna.views.session.origin() : current === 'quiz' ? 'learn' : current;
    document.querySelectorAll('nav a').forEach((a) => {
      if (a.dataset.view === navTarget) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    Minna.views[current].render();
    Minna.views.review.updateBadge();
  }

  /** Chuyển trang ngay lập tức (không chờ sự kiện hashchange) và ghi vào lịch sử trình duyệt. */
  function go(name) {
    if (location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
    show();
  }

  function start() {
    applyNavVisibility();
    window.addEventListener('hashchange', show);
    show();
  }

  Minna.router = { start, go, get current() { return current; } };
})(window.Minna);
