/** Trang "Học mới" (ja) / Trang "Học" có lộ trình (zh). */
(function (Minna) {
  'use strict';

  const { byId, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, lang, learnflow } = Minna.core;
  const { lessonChips, bindLessonChips, speak } = Minna.ui.components;
  const isZh = lang && lang.getCode() === 'zh';

  let cfgOpen = false;

  function renderJa() {
    byId('l-ja-wrap').hidden = false;
    byId('l-zh-wrap').hidden = true;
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

  function restoreHostedTools() {
    const cInner = byId('c-inner');
    const vCards = byId('v-cards');
    if (cInner && vCards && cInner.parentElement !== vCards) vCards.appendChild(cInner);
    const qInner = byId('q-inner');
    const vQuiz = byId('v-quiz');
    if (qInner && vQuiz && qInner.parentElement !== vQuiz) vQuiz.appendChild(qInner);
  }

  function renderListTool(lesson) {
    const words = vocab.wordsOf([lesson]);
    const stLabel = { known: 'Đã thuộc', learn: 'Đang học', new: 'Chưa học' };
    const stBadge = { known: 'badge-success', learn: 'badge-warning', new: 'badge-ghost' };
    const hanziHtml = (w) => (Minna.ui.components.clickableHanzi ? Minna.ui.components.clickableHanzi(w) : esc(w.kanji || w.reading));
    return `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body">
          <h2 class="card-title">${esc(vocab.title(lesson))} · ${words.length} từ</h2>
          <div class="overflow-x-auto">
            <table class="table table-zebra table-sm">
              <thead><tr><th>Từ</th><th>Pinyin</th><th>Nghĩa</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                ${words.map((w) => {
                  const st = progress.statusOf(w.id);
                  return `<tr>
                    <td class="jp text-lg font-semibold">${hanziHtml(w)}</td>
                    <td class="opacity-80">${esc(w.reading)}</td>
                    <td>${esc(w.meaning)}</td>
                    <td><span class="badge badge-sm ${stBadge[st]}">${stLabel[st]}</span></td>
                    <td><button class="btn btn-ghost btn-xs" data-say-id="${esc(w.id)}" aria-label="Nghe">🔊</button></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
  }

  function renderZh(param = '') {
    byId('l-ja-wrap').hidden = true;
    const wrap = byId('l-zh-wrap');
    wrap.hidden = false;
    restoreHostedTools();

    const cfg = progress.config;
    const lesson = learnflow.currentLesson();
    const group = vocab.groups.find((g) => g.lessons.includes(lesson)) || vocab.groups[0];
    const prog = lesson ? learnflow.lessonProgress(lesson) : { total: 0, learned: 0, known: 0, remaining: 0 };
    const left = progress.newLeftToday();
    const chunkSize = cfg.zhChunk || 5;

    const topBar = `
      <div class="lz-topbar flex flex-wrap items-center gap-2 mb-4">
        <select id="lz-level" class="select select-sm w-auto font-semibold" aria-label="Chọn cấp HSK">
          ${vocab.groups.map((g) => `<option value="${esc(g.key)}" ${g.key === group.key ? 'selected' : ''}>${esc(g.name)}</option>`).join('')}
        </select>
        <select id="lz-lesson" class="select select-sm flex-1 min-w-[180px]" aria-label="Chọn bài học">
          ${group.lessons.map((l) => `<option value="${l}" ${l === lesson ? 'selected' : ''}>${esc(vocab.lessonLabel(l, { short: true }).main)}</option>`).join('')}
        </select>
        <button type="button" id="lz-cfg-btn" class="btn btn-sm btn-outline" aria-expanded="${cfgOpen}" title="Tuỳ chọn học">⚙ Tuỳ chọn</button>
      </div>
      <div id="lz-cfg" class="card bg-base-100 shadow-sm border border-base-300 mb-4" ${cfgOpen ? '' : 'hidden'}>
        <div class="card-body p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <label class="flex flex-col gap-1">
            <span class="font-semibold">Từ mỗi nhóm</span>
            <select id="lz-chunk" class="select select-sm">${[3, 4, 5, 6, 7, 8].map((n) => `<option value="${n}" ${n === chunkSize ? 'selected' : ''}>${n} từ</option>`).join('')}</select>
          </label>
          <label class="flex flex-col gap-1">
            <span class="font-semibold">Kiểm tra nhanh</span>
            <select id="lz-qmode" class="select select-sm">
              <option value="mix" ${(cfg.zhQuizMode || 'mix') === 'mix' ? 'selected' : ''}>Trộn (chọn + gõ)</option>
              <option value="choice" ${cfg.zhQuizMode === 'choice' ? 'selected' : ''}>Chỉ chọn đáp án</option>
              <option value="type" ${cfg.zhQuizMode === 'type' ? 'selected' : ''}>Chỉ gõ pinyin</option>
            </select>
          </label>
          <label class="flex flex-col gap-1">
            <span class="font-semibold">Từ mới mỗi ngày</span>
            <select id="lz-np" class="select select-sm">${[5, 10, 15, 20, 30, 50].map((n) => `<option value="${n}" ${n === cfg.newPerDay ? 'selected' : ''}>${n} từ</option>`).join('')}</select>
          </label>
          <label class="flex items-center gap-2 cursor-pointer self-end pb-1">
            <input type="checkbox" id="lz-write" class="toggle toggle-sm toggle-primary" ${cfg.zhWriteStep !== false ? 'checked' : ''}>
            <span>Bước viết chữ mới</span>
          </label>
          <label class="flex items-center gap-2 cursor-pointer sm:col-span-2 lg:col-span-4">
            <input type="checkbox" id="lz-autochars" class="toggle toggle-sm toggle-primary" ${cfg.zhAutoChars ? 'checked' : ''}>
            <span>Thêm chữ Hán vào ôn tập <span class="opacity-60">(chỉ từ đã học)</span></span>
          </label>
        </div>
      </div>`;

    const activeParam = param || (Minna.router && Minna.router.current === 'learn' ? Minna.router.param : '');
    const [tool, toolParam = ''] = String(activeParam).split('/');
    if (tool === 'cards' || tool === 'quiz' || tool === 'list' || tool === 'pinyin') {
      const titles = { cards: 'Lật thẻ', quiz: 'Kiểm tra', list: 'Danh sách từ', pinyin: 'Bài 0: Pinyin & Thanh điệu' };
      wrap.innerHTML = `
        ${topBar}
        <div class="flex items-center gap-2 mb-4">
          <button type="button" class="btn btn-sm btn-ghost" data-go-learn>← Quay lại lộ trình Học</button>
          <span class="font-bold text-lg">${titles[tool]}</span>
        </div>
        <div id="lz-sub"></div>`;
      const sub = byId('lz-sub');
      if (tool === 'cards') {
        const cInner = byId('c-inner');
        if (cInner) sub.appendChild(cInner);
        Minna.views.cards.render(toolParam);
      } else if (tool === 'quiz') {
        const qInner = byId('q-inner');
        if (qInner) sub.appendChild(qInner);
        Minna.views.quiz.render();
      } else if (tool === 'pinyin' && Minna.views.pinyin) {
        Minna.views.pinyin.render(sub);
      } else {
        sub.innerHTML = renderListTool(toolParam && /^\d+$/.test(toolParam) ? Number(toolParam) : lesson);
      }
      return;
    }

    const isHsk1 = lesson && Math.floor(lesson / 1000) === 1;
    const showPinyinInvite = isHsk1 && !cfg.zhPinyinDone && !cfg.zhPinyinSkipped;
    const showPinyinReview = Boolean(cfg.zhPinyinDone || cfg.zhPinyinSkipped);
    const pinyinInviteHtml = showPinyinInvite ? `
      <div class="card bg-primary/10 border border-primary/30 shadow-sm mb-4" id="lz-pinyin-card">
        <div class="card-body p-4 flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div class="font-bold text-base">🎧 Mới học tiếng Trung?</div>
            <p class="text-sm opacity-80">Bắt đầu với <b>Bài 0: Pinyin và thanh điệu</b> (khoảng 15 phút) để nghe và đọc đúng ngay từ đầu.</p>
          </div>
          <div class="flex flex-wrap gap-2 shrink-0">
            <button type="button" id="lz-pinyin-go" class="btn btn-primary btn-sm">Học Bài 0</button>
            <button type="button" id="lz-pinyin-skip" class="btn btn-ghost btn-sm">Tôi biết pinyin rồi, bỏ qua</button>
          </div>
        </div>
      </div>` : '';

    const canContinue = prog.remaining > 0 && left > 0;
    const canOverQuota = prog.remaining > 0 && left === 0;
    const nextBatch = Math.min(prog.remaining, canContinue ? left : chunkSize, chunkSize);
    const learnedInLesson = vocab.wordsOf([lesson]).filter((w) => progress.cardOf(w.id)).map((w) => w.id);

    const heroLbl = lesson ? vocab.lessonLabel(lesson) : { main: '', sub: '' };
    wrap.innerHTML = `
      ${topBar}
      ${pinyinInviteHtml}
      <div class="card bg-base-100 shadow-md lz-hero">
        <div class="card-body">
          <div class="flex flex-wrap items-center gap-2">
            <span class="badge badge-primary badge-soft font-semibold">${esc(group.name)}</span>
            <span class="text-sm opacity-70">Bài đang học</span>
          </div>
          <h1 class="text-2xl font-bold mt-1">${esc(heroLbl.main)}</h1>
          ${heroLbl.sub ? `<p class="text-sm opacity-70">${esc(heroLbl.sub)}</p>` : ''}
          <div class="mt-3">
            <div class="flex justify-between text-sm mb-1">
              <span>Đã học <b>${prog.learned}</b> / ${prog.total} từ</span>
              <span class="opacity-70">Đã thuộc ${prog.known}</span>
            </div>
            <progress class="progress progress-primary w-full" value="${prog.learned}" max="${Math.max(1, prog.total)}"></progress>
          </div>
          <p class="text-sm opacity-80 mt-2">${
            prog.remaining === 0
              ? 'Bạn đã học hết từ mới của bài này!'
              : left > 0
                ? `Hôm nay còn chỉ tiêu <b>${left}</b> từ mới · Học theo nhóm ${chunkSize} từ (Làm quen → ${cfg.zhWriteStep !== false ? 'Viết → ' : ''}Kiểm tra nhanh).`
                : 'Bạn đã hoàn thành chỉ tiêu từ mới hôm nay.'
          }</p>
          <div class="flex flex-wrap gap-2 mt-4">
            ${canContinue ? `<button type="button" id="lz-start" class="btn btn-primary btn-lg flex-1 min-w-[200px]">▶ Học tiếp (${nextBatch} từ)</button>` : ''}
            ${canOverQuota ? `<button type="button" id="lz-start-extra" class="btn btn-primary btn-lg flex-1 min-w-[200px]">▶ Học thêm (${nextBatch} từ, vượt chỉ tiêu)</button>` : ''}
            ${learnedInLesson.length ? `<button type="button" id="lz-practice" class="btn btn-outline btn-lg">Ôn lại bài này</button>` : ''}
            ${prog.remaining === 0 ? `<button type="button" id="lz-next-lesson" class="btn btn-primary btn-lg flex-1">Chuyển sang bài tiếp theo →</button>` : ''}
          </div>
        </div>
      </div>

      <h2 class="text-lg font-bold mt-6 mb-3">Luyện thêm <span class="text-sm font-normal opacity-60">(không làm đổi lịch ôn)</span></h2>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a href="#learn/cards" class="card bg-base-100 shadow-sm hover:shadow-md transition-shadow border border-base-300">
          <div class="card-body p-4">
            <div class="font-bold text-base">🗂 Lật thẻ</div>
            <p class="text-sm opacity-70">Flashcard tự do cho bài đang học</p>
          </div>
        </a>
        <a href="#learn/quiz" class="card bg-base-100 shadow-sm hover:shadow-md transition-shadow border border-base-300">
          <div class="card-body p-4">
            <div class="font-bold text-base">📝 Kiểm tra</div>
            <p class="text-sm opacity-70">Trắc nghiệm nghĩa hoặc gõ pinyin</p>
          </div>
        </a>
        <a href="#learn/list" class="card bg-base-100 shadow-sm hover:shadow-md transition-shadow border border-base-300">
          <div class="card-body p-4">
            <div class="font-bold text-base">📋 Danh sách từ</div>
            <p class="text-sm opacity-70">${prog.total} từ của bài kèm trạng thái</p>
          </div>
        </a>
        ${showPinyinReview ? `
        <a href="#learn/pinyin" class="card bg-base-100 shadow-sm hover:shadow-md transition-shadow border border-base-300">
          <div class="card-body p-4">
            <div class="font-bold text-base">🎧 Ôn lại Bài 0: Pinyin</div>
            <p class="text-sm opacity-70">Thanh điệu, phát âm &amp; bài tập nghe${cfg.zhPinyinBest ? ` (tốt nhất ${cfg.zhPinyinBest}%)` : ''}</p>
          </div>
        </a>` : ''}
      </div>`;
    maybeAskPinyin();
  }

  let onboardShown = false;
  function maybeAskPinyin() {
    if (onboardShown || typeof document === 'undefined') return;
    const cfg = progress.config;
    if (cfg.zhOnboarded || progress.schedule().length > 0) return;
    onboardShown = true;
    let dlg = document.getElementById('zh-onboard-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'zh-onboard-modal';
      dlg.className = 'modal';
      dlg.innerHTML = `<div class="modal-box max-w-md">
        <h3 class="font-bold text-lg">Bạn đã biết pinyin chưa?</h3>
        <p class="py-2 text-sm opacity-80">Nếu mới bắt đầu học tiếng Trung, bạn nên học nhanh <b>Bài 0: Pinyin và thanh điệu</b> (~15 phút) trước khi vào Bài 1.</p>
        <div class="modal-action flex-wrap gap-2">
          <button type="button" class="btn btn-primary" id="zh-ob-pinyin">Chưa, học Bài 0</button>
          <button type="button" class="btn btn-outline" id="zh-ob-skip">Biết rồi, vào Bài 1</button>
        </div>
      </div>`;
      document.body.appendChild(dlg);
      dlg.querySelector('#zh-ob-pinyin').addEventListener('click', () => {
        progress.updateConfig({ zhOnboarded: true });
        if (dlg.close) dlg.close();
        Minna.router.go('learn', 'pinyin');
      });
      dlg.querySelector('#zh-ob-skip').addEventListener('click', () => {
        progress.updateConfig({ zhOnboarded: true, zhPinyinSkipped: true });
        if (dlg.close) dlg.close();
        renderZh('');
      });
    }
    if (dlg.showModal) dlg.showModal();
  }

  function render(param = '') {
    if (isZh) renderZh(param);
    else renderJa();
  }

  function init() {
    if (!isZh) {
      bindLessonChips(byId('l-chips'), 'learnLessons', renderJa);
      byId('l-np').addEventListener('change', (e) => { progress.updateConfig({ newPerDay: Number(e.target.value) }); renderJa(); });
      byId('l-go').addEventListener('click', () => Minna.views.session.start('learn'));
      return;
    }

    const wrap = byId('l-zh-wrap');
    wrap.addEventListener('change', (e) => {
      if (e.target.id === 'lz-level') {
        const g = vocab.groups.find((x) => x.key === e.target.value);
        if (g && g.lessons.length) {
          const first = g.lessons.find((l) => learnflow.lessonProgress(l).remaining > 0) || g.lessons[0];
          const set = new Set(progress.config.zhLessons || []);
          set.add(first);
          progress.updateConfig({ zhCurrent: first, zhLessons: [...set].sort((a, b) => a - b) }, { sync: false });
          const curTool = String(Minna.router.param || '').split('/')[0];
          if (curTool && Minna.router.param !== curTool) history.replaceState(null, '', `#learn/${curTool}`);
          renderZh(curTool);
        }
      } else if (e.target.id === 'lz-lesson') {
        const l = Number(e.target.value);
        const set = new Set(progress.config.zhLessons || []);
        set.add(l);
        progress.updateConfig({ zhCurrent: l, zhLessons: [...set].sort((a, b) => a - b) }, { sync: false });
        const curTool = String(Minna.router.param || '').split('/')[0];
        if (curTool && Minna.router.param !== curTool) history.replaceState(null, '', `#learn/${curTool}`);
        renderZh(curTool);
      } else if (e.target.id === 'lz-chunk') {
        progress.updateConfig({ zhChunk: Number(e.target.value) });
        renderZh(Minna.router.param);
      } else if (e.target.id === 'lz-qmode') {
        progress.updateConfig({ zhQuizMode: e.target.value });
      } else if (e.target.id === 'lz-np') {
        progress.updateConfig({ newPerDay: Number(e.target.value) });
        renderZh(Minna.router.param);
      } else if (e.target.id === 'lz-write') {
        progress.updateConfig({ zhWriteStep: e.target.checked });
        renderZh(Minna.router.param);
      } else if (e.target.id === 'lz-autochars') {
        progress.updateConfig({ zhAutoChars: e.target.checked });
        if (e.target.checked) learnflow.backfillLearnedChars();
        Minna.views.review.updateBadge();
      }
    });

    wrap.addEventListener('click', (e) => {
      const sayBtn = e.target.closest('[data-say-id]');
      if (sayBtn) {
        const w = vocab.byId[sayBtn.dataset.sayId];
        if (w) speak(w);
        return;
      }
      if (e.target.closest('#lz-cfg-btn')) {
        cfgOpen = !cfgOpen;
        const box = byId('lz-cfg');
        if (box) box.hidden = !cfgOpen;
        return;
      }
      if (e.target.closest('[data-go-learn]')) {
        Minna.router.go('learn');
        return;
      }
      if (e.target.closest('#lz-start')) {
        Minna.views.session.start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: false });
        return;
      }
      if (e.target.closest('#lz-start-extra')) {
        Minna.views.session.start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: true });
        return;
      }
      if (e.target.closest('#lz-practice')) {
        const ids = vocab.wordsOf([learnflow.currentLesson()]).filter((w) => progress.cardOf(w.id)).map((w) => w.id);
        if (ids.length) Minna.views.session.start('practice', ids);
        return;
      }
      if (e.target.closest('#lz-pinyin-go')) {
        progress.updateConfig({ zhOnboarded: true });
        Minna.router.go('learn', 'pinyin');
        return;
      }
      if (e.target.closest('#lz-pinyin-skip')) {
        progress.updateConfig({ zhPinyinSkipped: true, zhOnboarded: true });
        renderZh('');
        return;
      }
      if (e.target.closest('#lz-next-lesson')) {
        learnflow.advanceIfDone();
        renderZh('');
      }
    });
  }

  function onKey(e, onButton) {
    if (isZh && Minna.router && String(Minna.router.param || '').startsWith('pinyin') && Minna.views.pinyin && Minna.views.pinyin.onKey) {
      Minna.views.pinyin.onKey(e, onButton);
    }
  }

  Minna.views.learn = { init, render, onKey };
})(window.Minna);
