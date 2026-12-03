/** Trang "Học mới": chọn bài, đặt số từ mới mỗi ngày, bắt đầu phiên học. */
(function (Minna) {
  'use strict';

  const { byId } = Minna.core.utils;
  const { progress, vocab } = Minna.core;
  const { lessonChips, bindLessonChips } = Minna.ui.components;

  function render() {
    const cfg = progress.config;
    byId('l-chips').innerHTML = lessonChips(cfg.learnLessons, 'new');
    byId('l-np').value = String(cfg.newPerDay);

    const pool = vocab.wordsOf(cfg.learnLessons).filter((w) => progress.statusOf(w.id) === progress.Status.NEW).length;
    const left = progress.newLeftToday();
    const count = Math.min(pool, left || cfg.newPerDay);

    byId('l-n').textContent = count;
    byId('l-note').textContent = !cfg.learnLessons.length
      ? 'Chọn ít nhất một bài ở trên.'
      : !pool
        ? 'Các bài đã chọn không còn từ mới. Chọn bài khác nhé.'
        : left
          ? `Hôm nay còn ${left} từ mới theo mục tiêu. Các bài đã chọn còn ${pool} từ chưa học.`
          : `Bạn đã đạt mục tiêu hôm nay. Bấm để học thêm ${count} từ.`;
    byId('l-go').disabled = !count;
  }

  function init() {
    bindLessonChips(byId('l-chips'), 'learnLessons', render);
    byId('l-np').addEventListener('change', (e) => { progress.updateConfig({ newPerDay: Number(e.target.value) }); render(); });
    byId('l-go').addEventListener('click', () => Minna.views.session.start('learn'));
  }

  Minna.views.learn = { init, render };
})(window.Minna);
