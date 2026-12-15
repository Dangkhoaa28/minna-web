/** Điều hướng giữa các trang bằng #hash (#today, #review, #learn, #quiz, #cards, #kanji, #radicals, #grammar, #listen, #stats). */
(function (Minna) {
  'use strict';

  const DEFAULT_VIEW = 'today';
  const VIEWS = ['today', 'review', 'session', 'learn', 'quiz', 'cards', 'topics', 'kanji', 'radicals', 'grammar', 'listen', 'stats'];
  const ZH_REDIRECTS = {
    quiz: 'learn:quiz',
    cards: 'learn:cards',
    radicals: 'kanji:radicals',
    listen: 'grammar:listen',
  };
  const JA_REDIRECTS = {
    quiz: 'learn:quiz',
    cards: 'learn:cards',
    radicals: 'kanji:radicals',
    listen: 'grammar:listen',
  };
  let current = DEFAULT_VIEW;
  let currentParam = '';

  function resolve(hash = location.hash) {
    const raw = (hash || '').replace(/^#/, '');
    const parts = raw.split('/');
    let name = parts[0] || DEFAULT_VIEW;
    let param = parts.slice(1).join('/');
    const code = Minna.core.lang ? Minna.core.lang.getCode() : 'ja';
    const redir = code === 'zh' ? ZH_REDIRECTS : JA_REDIRECTS;
    if (redir[name]) {
      const [to, defParam] = redir[name].split(':');
      name = to;
      if (!param) param = defParam;
    }
    if (!VIEWS.includes(name)) { name = DEFAULT_VIEW; param = ''; }
    if (Minna.core.lang && !Minna.core.lang.isViewEnabled(name)) { name = DEFAULT_VIEW; param = ''; }
    if (name === 'session' && Minna.views.session && !Minna.views.session.isActive()) { name = DEFAULT_VIEW; param = ''; }
    return { name, param };
  }

  function applyNavVisibility() {
    const lang = Minna.core.lang;
    if (!lang) return;
    const nav = lang.current().nav;
    document.querySelectorAll('nav a[data-view]').forEach((a) => {
      const view = a.dataset.view;
      const enabled = (!nav || nav.includes(view)) && lang.isViewEnabled(view);
      const target = a.closest('li') || a;
      target.hidden = !enabled;
      target.classList.toggle('hidden', !enabled);
      if (nav && enabled) target.style.order = String(nav.indexOf(view));
    });
  }

  function show() {
    const res = resolve();
    current = res.name;
    currentParam = res.param;
    for (const name of VIEWS) {
      const el = document.getElementById(`v-${name}`);
      if (el) el.classList.toggle('on', name === current);
    }
    const navTarget = current === 'session' ? Minna.views.session.origin() : current === 'quiz' ? 'learn' : current;
    document.querySelectorAll('nav a').forEach((a) => {
      if (a.dataset.view === navTarget) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    Minna.views[current].render(currentParam);
    Minna.views.review.updateBadge();
  }

  /** Chuyển trang ngay lập tức (không chờ sự kiện hashchange) và ghi vào lịch sử trình duyệt. */
  function go(name, param = '') {
    const hash = param ? `#${name}/${param}` : `#${name}`;
    if (location.hash !== hash) history.pushState(null, '', hash);
    show();
  }

  function start() {
    applyNavVisibility();
    document.documentElement.classList.add('nav-ready');
    window.addEventListener('hashchange', show);
    show();
  }

  Minna.router = { start, go, resolve, get current() { return current; }, get param() { return currentParam; } };
})(window.Minna);
