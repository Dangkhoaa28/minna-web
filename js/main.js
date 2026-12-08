/** Điểm khởi động: khởi tạo các trang, phím tắt toàn cục, rồi mở trang theo #hash. */
(function (Minna) {
  'use strict';

  const views = ['today', 'review', 'session', 'learn', 'quiz', 'cards', 'kanji', 'radicals', 'grammar', 'listen', 'stats'];
  views.forEach((name) => Minna.views[name].init && Minna.views[name].init());
  Minna.ui.theme.init();
  Minna.ui.langSwitch.init();
  Minna.ui.cloudPanel.init();
  Minna.core.cloud.init();

  document.addEventListener('keydown', (e) => {
    const target = e.target instanceof Element ? e.target : document.body;
    if (target.closest('input, select, textarea')) return;
    const view = Minna.views[Minna.router.current];
    if (view && view.onKey) view.onKey(e, !!target.closest('button, a'));
  });

  Minna.router.start();
})(window.Minna);
