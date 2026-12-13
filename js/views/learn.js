/** Trang "Học mới" (ja) / Trang "Học" có lộ trình (zh). */
(function (Minna) {
  'use strict';

  const { byId, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, lang, learnflow } = Minna.core;
  const { lessonChips, bindLessonChips, speak } = Minna.ui.components;
  const isZh = lang && lang.getCode() === 'zh';

  const ICON_GEAR = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';
  const ICON_CARDS = '<svg class="w-5 h-5 opacity-75 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="14" height="16" rx="2"/><path d="M7 3h12a2 2 0 0 1 2 2v14"/></svg>';
  const ICON_QUIZ = '<svg class="w-5 h-5 opacity-75 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>';
  const ICON_LIST = '<svg class="w-5 h-5 opacity-75 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>';
  let viewLevel = null;
  let savedTimer = null;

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

  function levelTabsHtml(curGroup) {
    const activeKey = viewLevel || (curGroup && curGroup.key) || 'hsk1';
    const cards = vocab.groups.map((g) => {
      const sum = learnflow.levelSummary ? learnflow.levelSummary(g.key) : { lessons: g.lessons.length, done: 0, current: g.key === curGroup.key };
      const pct = sum.lessons ? Math.round((sum.done / sum.lessons) * 100) : 0;
      const isActive = g.key === activeKey;
      return `<button type="button" class="lz-lv ${isActive ? 'is-active' : ''}" data-level="${esc(g.key)}" aria-pressed="${isActive}">
        <span class="lz-lv-top"><span class="lz-lv-name">${esc(g.name)}</span>${sum.current ? '<span class="lz-lv-dot" title="Cấp đang học"></span>' : ''}</span>
        <span class="lz-lv-sub">${sum.done}/${sum.lessons} bài</span>
        <span class="lz-lv-bar"><i style="width:${pct}%"></i></span>
      </button>`;
    }).join('');
    return `<div class="lz-levelbar mb-4">
      <div class="lz-levels" style="--lv-n:${vocab.groups.length}">${cards}</div>
      <button type="button" id="lz-cfg-btn" class="lz-cfg-btn" aria-label="Tuỳ chọn học">${ICON_GEAR}<span class="hidden sm:inline">Tuỳ chọn</span></button>
    </div>`;
  }

  function jaGramMeta(lesson) {
    if (!lesson) return { set: 'minna1', key: '', list: [] };
    const key = lesson <= 50 ? `m${lesson}` : lesson < 200 ? `n3-${lesson - 100}` : `n2-${lesson - 200}`;
    const set = lesson <= 25 ? 'minna1' : lesson <= 50 ? 'minna' : lesson < 200 ? 'n3' : 'n2';
    const { grammar } = Minna.core;
    const list = (grammar && grammar.byGroup && grammar.byGroup[key] && grammar.byGroup[key].items) || [];
    return { set, key, list };
  }

  function heroHtml(lesson, group, prog, left, learnedInLesson) {
    const lbl = lesson ? vocab.lessonLabel(lesson) : { main: '', zh: '', py: '', num: 1 };
    const lv = lesson ? Math.floor(lesson / 1000) : 1;
    const num = lesson ? (lesson % 1000) : 1;
    const zhTitles = isZh ? ((window.ZH_LESSON_TITLES && window.ZH_LESSON_TITLES[lesson]) || {}) : {};
    const { grammar } = Minna.core;
    const jaMeta = !isZh ? jaGramMeta(lesson) : null;
    const gramList = isZh
      ? ((grammar && grammar.byGroup && grammar.byGroup[`hsk${lv}-${num}`]) || [])
      : jaMeta.list;
    const jaFirstPat = (!isZh && gramList[0]) ? gramList[0].pattern : '';

    const pct = prog.total ? Math.round((prog.learned / prog.total) * 100) : 0;
    const words = vocab.wordsOf([lesson]);
    const chipsHtml = words.map((w) => {
      const learned = learnflow.isLearned ? learnflow.isLearned(w.id) : progress.statusOf(w.id) !== progress.Status.NEW;
      return `<span class="lz-wchip ${learned ? 'is-learned' : ''}" title="${esc(`${w.reading} — ${w.meaning}`)}">${esc(w.kanji || w.reading)}</span>`;
    }).join('');

    const showListenPart = isZh ? Boolean(window.ZH_DIALOGS && window.ZH_DIALOGS[lesson]) : Boolean(window.JA_DIALOGS && window.JA_DIALOGS[lesson]);
    const partsHtml = `
      <div class="lz-parts mt-4">
        <div class="lz-part">
          <div class="font-semibold text-sm">Từ vựng${prog.remaining === 0 ? ' ✓' : ''}</div>
          <div class="text-xs opacity-65">xem hết từ là xong, kiểm tra tuỳ chọn</div>
        </div>
        ${gramList.length ? `<button type="button" class="lz-part is-link" data-open-gram="${isZh ? `${lv}-${num}` : esc(jaMeta.key)}" data-gram-set="${isZh ? `hsk${lv}` : esc(jaMeta.set)}">
          <div class="font-semibold text-sm">Ngữ pháp${isZh ? ` bài ${num}` : ''}</div>
          <div class="text-xs opacity-65">${gramList.length} mẫu câu</div>
        </button>` : ''}
        ${showListenPart ? `<button type="button" class="lz-part is-link" data-open-listen="${lesson}">
          <div class="font-semibold text-sm">Nghe</div>
          <div class="text-xs opacity-65">hội thoại của bài</div>
        </button>` : ''}
      </div>`;

    return `<div class="card bg-base-100 shadow-md lz-hero">
      <div class="card-body">
        <div class="flex flex-wrap items-center gap-2">
          <span class="badge badge-primary badge-soft font-semibold">Bài đang học · ${esc(group.name)}</span>
          ${prog.remaining === 0 ? '<span class="badge badge-success badge-soft font-semibold">✓ Đã học xong</span>' : ''}
        </div>
        <h1 class="text-2xl font-bold mt-1">${esc(isZh ? lbl.main : vocab.label(lesson))}</h1>
        ${zhTitles.zh ? `<p class="text-sm opacity-70"><span class="jp mr-1">${esc(zhTitles.zh)}</span> ${esc(zhTitles.py || '')}</p>` : ''}
        ${jaFirstPat ? `<p class="text-sm opacity-70 jp">${esc(jaFirstPat)}</p>` : ''}
        <div class="mt-3">
          <div class="lz-card-bar"><i style="width:${pct}%"></i></div>
          <div class="flex flex-wrap justify-between gap-x-3 gap-y-0.5 text-xs opacity-75 mt-1.5">
            <span>Đã học <b>${prog.learned}</b> / ${prog.total} từ</span>
            <span>${prog.remaining === 0 ? 'Đã xem hết từ của bài' : `Xem hết ${prog.remaining} từ còn lại là xong bài`}</span>
          </div>
        </div>
        <div class="lz-words mt-3">${chipsHtml}</div>
        ${partsHtml}
        <div class="flex flex-wrap gap-2 mt-4">
          ${prog.remaining === 0
            ? `<button type="button" id="lz-relearn" class="btn btn-primary btn-lg flex-1 min-w-[200px]">↺ Học lại ${esc(vocab.label(lesson))} (${prog.total} từ)</button>
               <button type="button" id="lz-quiz-ready" class="btn btn-outline btn-lg">✓ Kiểm tra bài này</button>`
            : `<button type="button" id="lz-start" class="btn btn-primary btn-lg flex-1 min-w-[200px]">▶ ${prog.learned ? 'Học nốt' : 'Học'} ${esc(vocab.label(lesson))} (${prog.remaining} từ)</button>`}
        </div>
      </div>
    </div>`;
  }

  function sideHtml(lesson, prog, cfg) {
    const isHsk1 = isZh && lesson && Math.floor(lesson / 1000) === 1;
    const showPinyinInvite = isHsk1 && !cfg.zhPinyinDone && !cfg.zhPinyinSkipped;
    const kanaDone = cfg.jaKanaDone || {};
    const showKanaInvite = !isZh && lesson <= 24 && !(kanaDone.hira && kanaDone.kata) && !cfg.jaKanaSkipped;
    const b0Box = showPinyinInvite ? `
      <div class="card bg-primary/10 border border-primary/30 shadow-sm mb-4" id="lz-pinyin-card">
        <div class="card-body p-4">
          <div class="font-bold text-base">Mới học tiếng Trung?</div>
          <p class="text-sm opacity-80">Học <b>Bài 0: Pinyin và thanh điệu</b> để nghe và đọc đúng ngay từ đầu.</p>
          <div class="flex flex-wrap items-center gap-2 mt-2">
            <button type="button" id="lz-pinyin-go" class="btn btn-primary btn-sm">Học Bài 0</button>
            <button type="button" id="lz-pinyin-skip" class="btn btn-ghost btn-sm">Tôi biết rồi, ẩn đi</button>
          </div>
          <p class="text-xs opacity-65 mt-2">Ẩn rồi vẫn mở lại được ở thẻ "Bài 0" đầu dải bài bên dưới.</p>
        </div>
      </div>` : showKanaInvite ? `
      <div class="card bg-primary/10 border border-primary/30 shadow-sm mb-4" id="lz-kana-card">
        <div class="card-body p-4">
          <div class="font-bold text-base">Mới học tiếng Nhật?</div>
          <p class="text-sm opacity-80">Học <b>Bài 0: Hiragana &amp; Katakana</b> để đọc bảng chữ cái ngay từ đầu.</p>
          <div class="flex flex-wrap items-center gap-2 mt-2">
            <button type="button" class="btn btn-primary btn-sm" data-open-kana>Học bảng chữ</button>
            <button type="button" id="lz-kana-skip" class="btn btn-ghost btn-sm">Tôi biết rồi, ẩn đi</button>
          </div>
          <p class="text-xs opacity-65 mt-2">Ẩn rồi vẫn mở lại được ở thẻ "Bài 0" đầu dải bài bên dưới.</p>
        </div>
      </div>` : '';

    return `${b0Box}
      <div class="card bg-base-100 shadow-md">
        <div class="card-body p-4">
          <div class="font-bold text-base">Luyện thêm ${esc(vocab.label(lesson))}</div>
          <p class="text-xs opacity-65 -mt-1 mb-2">Không làm đổi lịch ôn</p>
          <div class="divide-y divide-base-300">
            <a href="#learn/cards" class="lz-extra-row">${ICON_CARDS}<div class="flex-1 min-w-0"><div class="font-semibold text-sm">Flashcard</div><div class="text-xs opacity-65">Bộ thẻ của các bài đã học xong</div></div><span class="opacity-50">›</span></a>
            <a href="#learn/quiz" class="lz-extra-row">${ICON_QUIZ}<div class="flex-1 min-w-0"><div class="font-semibold text-sm">Kiểm tra</div><div class="text-xs opacity-65">${isZh ? 'Chọn nghĩa, nghe, gõ pinyin' : 'Chọn nghĩa, nghe, gõ cách đọc, điền câu'}</div></div><span class="opacity-50">›</span></a>
            <a href="#learn/list" class="lz-extra-row">${ICON_LIST}<div class="flex-1 min-w-0"><div class="font-semibold text-sm">Danh sách từ</div><div class="text-xs opacity-65">Tất cả ${prog.total} từ của bài kèm trạng thái</div></div><span class="opacity-50">›</span></a>
          </div>
        </div>
      </div>`;
  }

  function lessonRailHtml(curLesson, cfg) {
    const grp = vocab.groups.find((g) => g.key === viewLevel) || vocab.groups[0];
    const isHsk1 = isZh && grp.key === 'hsk1';
    const isN5 = !isZh && grp.key === 'n5';
    const kanaDone = cfg.jaKanaDone || {};
    const b0Card = isHsk1 ? `
      <button type="button" class="lz-card is-b0" data-open-pinyin>
        <div class="flex items-center justify-between gap-1 text-xs">
          <span class="font-bold">Bài 0</span>
          <span class="badge badge-xs badge-secondary">${cfg.zhPinyinDone ? 'Xong' : 'Pinyin'}</span>
        </div>
        <div class="font-bold text-sm mt-1">Pinyin &amp; thanh điệu</div>
        <div class="text-xs opacity-70 truncate">Ôn lại cách đọc bất cứ lúc nào</div>
      </button>` : isN5 ? `
      <button type="button" class="lz-card is-b0" data-open-kana>
        <div class="flex items-center justify-between gap-1 text-xs">
          <span class="font-bold">Bài 0</span>
          <span class="badge badge-xs badge-secondary">${(kanaDone.hira && kanaDone.kata) ? 'Xong' : 'Kana'}</span>
        </div>
        <div class="font-bold text-sm mt-1">Hiragana &amp; Katakana</div>
        <div class="text-xs opacity-70 truncate">Ôn lại bảng chữ bất cứ lúc nào</div>
      </button>` : '';

    const cards = grp.lessons.map((l) => {
      const p = learnflow.lessonProgress(l);
      const lbl = vocab.lessonLabel(l, { short: true });
      const zhT = isZh ? ((window.ZH_LESSON_TITLES && window.ZH_LESSON_TITLES[l]) || {}) : {};
      const jaPat = !isZh ? (jaGramMeta(l).list[0]?.pattern || `${p.total} từ`) : '';
      const done = p.remaining === 0;
      const isCur = l === curLesson;
      const pct = p.total ? Math.round((p.learned / p.total) * 100) : 0;
      const badge = lbl.pending
        ? '<span class="badge badge-xs badge-ghost">Đang dịch</span>'
        : isCur
          ? '<span class="badge badge-xs badge-primary">Đang học</span>'
          : done
            ? '<span class="badge badge-xs badge-success">Xong</span>'
            : '';
      return `<button type="button" class="lz-card${done ? ' is-done' : ''}${isCur ? ' is-cur' : ''}" data-lesson-pick="${l}">
        <div class="flex items-center justify-between gap-1 text-xs">
          <span class="opacity-70 font-semibold">${esc(isZh ? `Bài ${l % 1000}` : vocab.label(l))}</span>
          ${badge}
        </div>
        ${isZh
          ? `<div class="jp font-bold text-base truncate mt-0.5">${esc(zhT.zh || '')}</div><div class="text-xs opacity-75 truncate">${esc(zhT.vi || lbl.main)}</div>`
          : `<div class="jp font-bold text-sm truncate mt-1">${esc(jaPat)}</div><div class="text-xs opacity-70 truncate">${p.learned}/${p.total} từ</div>`}
        ${isCur ? `<div class="lz-card-bar mt-2"><i style="width:${pct}%"></i></div>` : ''}
      </button>`;
    }).join('');

    const curIdx = grp.lessons.indexOf(curLesson);
    const posNum = curIdx >= 0 ? curIdx + 1 : 1;
    const dotsHtml = grp.lessons.length < 40
      ? `<div class="lz-dots mt-2">${(isHsk1 || isN5) ? '<i class="is-b0"></i>' : ''}${grp.lessons.map((l) => {
        const done = learnflow.lessonProgress(l).remaining === 0;
        const isCur = l === curLesson;
        return `<i class="${isCur ? 'is-cur' : done ? 'is-done' : ''}"></i>`;
      }).join('')}</div>`
      : '';

    return `
      <div class="mt-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2 mb-2">
          <div>
            <span class="font-bold text-base">Các bài ${esc(grp.name)}</span>
            <span class="text-xs opacity-65 ml-2">Lướt sang ngang hoặc bấm mũi tên để chuyển bài</span>
          </div>
          <span class="text-xs font-semibold opacity-75" id="lz-rail-pos">Bài ${posNum} / ${grp.lessons.length}</span>
        </div>
        <div class="lz-rail">
          <button type="button" class="lz-rail-btn lz-rail-prev" data-rail-prev aria-label="Bài trước">‹</button>
          <div class="lz-rail-track" id="lz-rail-track" tabindex="0">${b0Card}${cards}</div>
          <button type="button" class="lz-rail-btn lz-rail-next" data-rail-next aria-label="Bài sau">›</button>
        </div>
        ${dotsHtml}
      </div>`;
  }

  const ICON_LOCK = '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  /** Mục "Flashcard theo bài": bài đã học xong thì mở bộ thẻ đầy đủ, bài chưa xong thì hiện nhưng khoá. */
  function deckSectionHtml(selected) {
    const grp = vocab.groups.find((g) => g.key === viewLevel) || vocab.groups[0];
    if (!grp) return '';
    let open = 0;
    const items = grp.lessons.map((l) => {
      const p = learnflow.lessonProgress(l);
      const name = isZh ? `Bài ${l % 1000}` : vocab.label(l);
      if (p.total && p.remaining === 0) {
        open += 1;
        return `<button type="button" class="lz-deck is-open${l === selected ? ' is-sel' : ''}" data-open-deck="${l}" aria-pressed="${l === selected}" title="Mở flashcard ${esc(name)} (${p.total} từ)">
          <span class="font-bold text-sm">${esc(name)}</span>
          <span class="text-xs opacity-75">${p.total} thẻ</span>
        </button>`;
      }
      return `<div class="lz-deck is-locked" aria-disabled="true" title="Học xong ${esc(name)} để mở flashcard (đã học ${p.learned}/${p.total} từ)">
        <span class="font-bold text-sm flex items-center gap-1">${ICON_LOCK}${esc(name)}</span>
        <span class="text-xs opacity-70">${p.learned}/${p.total} từ</span>
      </div>`;
    }).join('');
    return `
      <div class="card bg-base-100 shadow-md mb-4" id="lz-decks">
        <div class="card-body p-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span class="font-bold text-base">Chọn bộ thẻ · ${esc(grp.name)}</span>
              <span class="text-xs opacity-65 ml-2">Học xong bài nào thì mở bộ thẻ đầy đủ của bài đó. Đổi cấp N5/N4… ở trên.</span>
            </div>
            <span class="text-xs font-semibold opacity-75">Đã mở ${open} / ${grp.lessons.length} bài</span>
          </div>
          <div class="lz-decks mt-2">${items}</div>
        </div>
      </div>`;
  }

  function renderOptions() {
    const dlg = byId('lz-opts');
    if (!dlg) return;
    const cfg = progress.config;
    const prev = learnflow.optionsPreview ? learnflow.optionsPreview(cfg) : { finishText: '', flow: '', sample: { mode: 'choice', word: { kanji: '谢谢', reading: 'xièxie', meaning: 'cảm ơn' } } };

    const q1Vals = [5, 10, 20];
    const q1Meta = {
      5: ['Ít', 'nửa bài / ngày'],
      10: ['Vừa', '1 bài / ngày'],
      20: ['Nhiều', '2 bài / ngày'],
    };
    const npCur = Number(cfg.newPerDay) || 10;
    const npCustom = !q1Vals.includes(npCur);
    const npNear = q1Vals.reduce((a, b) => (Math.abs(b - npCur) < Math.abs(a - npCur) ? b : a));


    const q3Vals = ['choice', 'mix', 'type'];
    const q3Meta = { choice: ['Dễ', 'chỉ bấm chọn'], mix: ['Vừa', 'chọn + tự gõ'], type: ['Khó', isZh ? 'chỉ tự gõ pinyin' : 'chỉ tự gõ cách đọc'] };
    const qmCur = cfg.zhQuizMode || 'choice';
    const w = prev.sample.word;
    const romajiEx = !isZh && window.wanakana && window.wanakana.toRomaji ? window.wanakana.toRomaji(w.reading || 'sensei') : 'nihao';
    const sampleHtml = qmCur === 'choice'
      ? `<span class="jp font-bold mr-1">${esc(w.kanji || w.reading)}</span> nghĩa là gì? <span class="badge badge-xs badge-success ml-1">${esc(w.meaning)}</span>`
      : qmCur === 'mix'
        ? `<span class="jp font-bold mr-1">${esc(w.kanji || w.reading)}</span> gồm 2 ô chọn + ô gõ <code>${esc(romajiEx)}</code>`
        : `${isZh ? 'Gõ pinyin' : 'Gõ cách đọc'} cho <span class="jp font-bold">${esc(w.kanji || w.reading)}</span>: <code>${esc(romajiEx)}</code>`;

    const writeOn = cfg.zhWriteStep !== false;

    dlg.querySelector('.lz-drawer-body').innerHTML = `
      <div class="lz-opt-q">
        <div class="flex items-center gap-2 font-bold"><span class="lz-qnum">1</span> Mỗi ngày bạn muốn học bao nhiêu?</div>
        <div class="grid grid-cols-3 gap-2 mt-2">
          ${q1Vals.map((v) => {
            const on = npCur === v;
            const near = npCustom && npNear === v;
            return `<button type="button" class="lz-opt-card${on ? ' is-on' : ''}${near ? ' is-near' : ''}" data-opt-key="newPerDay" data-opt-val="${v}">
              <b>${q1Meta[v][0]}</b><small>${q1Meta[v][1]}</small>
            </button>`;
          }).join('')}
        </div>
        ${npCustom ? `<p class="text-xs opacity-70 mt-1">Đang dùng: ${npCur} từ mới mỗi ngày (cài đặt cũ)</p>` : ''}
        <div class="lz-opt-prev mt-2"><div class="text-[11px] font-bold uppercase opacity-60">Bạn sẽ học thế này</div><div class="text-xs mt-0.5">${esc(prev.finishText)}</div></div>
      </div>

      <div class="lz-opt-q">
        <div class="flex items-center gap-2 font-bold"><span class="lz-qnum">2</span> Học theo bài thế nào?</div>
        <div class="lz-opt-prev mt-2"><div class="text-[11px] font-bold uppercase opacity-60">Bạn sẽ học thế này</div><div class="text-xs mt-0.5">${esc(prev.flow)}</div></div>
      </div>

      <div class="lz-opt-q">
        <div class="flex items-center gap-2 font-bold"><span class="lz-qnum">3</span> ${isZh ? 'Bài kiểm tra khó cỡ nào?' : 'Bài kiểm tra gồm những dạng nào?'}</div>
        ${!isZh && Minna.views.quiz && Minna.views.quiz.mixEditorHtml ? `<div class="mt-2" data-mix-box>${Minna.views.quiz.mixEditorHtml()}</div>` : `<div class="grid grid-cols-3 gap-2 mt-2">
          ${q3Vals.map((v) => `<button type="button" class="lz-opt-card${qmCur === v ? ' is-on' : ''}" data-opt-key="zhQuizMode" data-opt-val="${v}">
            <b>${q3Meta[v][0]}</b><small>${q3Meta[v][1]}</small>
          </button>`).join('')}
        </div>
        <div class="lz-opt-prev mt-2"><div class="text-[11px] font-bold uppercase opacity-60">Bạn sẽ học thế này</div><div class="text-xs mt-0.5">${sampleHtml}</div></div>`}
      </div>

      <div class="lz-opt-q">
        <div class="flex items-center gap-2 font-bold"><span class="lz-qnum">4</span> ${isZh ? 'Có tập viết chữ Hán không?' : 'Có luyện viết kanji không?'}</div>
        <label class="flex items-center gap-3 mt-2 cursor-pointer">
          <input type="checkbox" class="toggle toggle-primary" data-opt-write ${writeOn ? 'checked' : ''}>
          <span class="font-semibold text-sm">${writeOn ? (isZh ? 'Có, tập viết chữ mới' : 'Có, tập viết kanji mới') : 'Không, bỏ qua bước viết'}</span>
        </label>
        <div class="lz-opt-prev mt-2"><div class="text-[11px] font-bold uppercase opacity-60">Bạn sẽ học thế này</div><div class="text-xs mt-0.5">${isZh ? 'Gặp chữ Hán mới thì viết theo nét 1 lần. Tắt đi nếu chỉ muốn học nghe, đọc.' : 'Gặp chữ kanji mới thì viết theo nét 1 lần. Tắt đi nếu chỉ muốn nghe, đọc.'}</div></div>
      </div>`;

    const showB0Btn = dlg.querySelector('#lz-opt-showb0');
    if (showB0Btn) showB0Btn.hidden = isZh ? !cfg.zhPinyinSkipped : !cfg.jaKanaSkipped;
  }

  function openOptions() {
    let dlg = byId('lz-opts');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'lz-opts';
      dlg.className = 'modal';
      dlg.innerHTML = `
        <div class="lz-drawer bg-base-100 text-base-content">
          <div class="flex items-center justify-between px-5 py-4 border-b border-base-300">
            <h2 class="text-lg font-bold">Tuỳ chọn học</h2>
            <button type="button" class="btn btn-sm btn-circle btn-ghost" data-opt-close aria-label="Đóng">✕</button>
          </div>
          <div class="lz-drawer-body p-5 space-y-5 overflow-y-auto flex-1"></div>
          <div class="flex items-center justify-between gap-2 px-5 py-3 border-t border-base-300 text-xs">
            <div class="flex items-center gap-3">
              <button type="button" id="lz-opt-showb0" class="link link-primary font-semibold">Hiện lại hộp Bài 0</button>
              <button type="button" id="lz-opt-reset" class="link opacity-70">Về mặc định</button>
            </div>
            <span id="lz-opt-saved" class="text-success font-semibold" hidden>✓ Đã lưu</span>
          </div>
        </div>
        <form method="dialog" class="modal-backdrop"><button>close</button></form>`;
      document.body.appendChild(dlg);

      const flashSaved = () => {
        const el = dlg.querySelector('#lz-opt-saved');
        if (!el) return;
        el.hidden = false;
        clearTimeout(savedTimer);
        savedTimer = setTimeout(() => { el.hidden = true; }, 2000);
      };

      dlg.addEventListener('click', (e) => {
        if (e.target.closest('[data-opt-close]')) {
          if (dlg.close) dlg.close();
          return;
        }
        const optBtn = e.target.closest('[data-opt-key]');
        if (optBtn) {
          const k = optBtn.dataset.optKey;
          const v = k === 'zhQuizMode' ? optBtn.dataset.optVal : Number(optBtn.dataset.optVal);
          progress.updateConfig({ [k]: v });
          renderOptions();
          renderZh(Minna.router ? Minna.router.param : '');
          flashSaved();
          return;
        }
        if (e.target.closest('#lz-opt-showb0')) {
          progress.updateConfig(isZh ? { zhPinyinSkipped: false } : { jaKanaSkipped: false });
          renderOptions();
          renderZh(Minna.router ? Minna.router.param : '');
          flashSaved();
          return;
        }
        if (e.target.closest('#lz-opt-reset')) {
          progress.updateConfig({ newPerDay: 10, zhChunk: 5, zhQuizMode: 'choice', zhWriteStep: true });
          renderOptions();
          renderZh(Minna.router ? Minna.router.param : '');
          flashSaved();
        }
      });

      dlg.addEventListener('input', (e) => {
        const box = e.target.closest && e.target.closest('[data-mix-box]');
        if (box && Minna.views.quiz.onMixInput) Minna.views.quiz.onMixInput(e, box);
      });

      dlg.addEventListener('change', (e) => {
        const mixBox = e.target.closest && e.target.closest('[data-mix-box]');
        if (mixBox && Minna.views.quiz.onMixInput) {
          Minna.views.quiz.onMixInput(e, mixBox);
          flashSaved();
          return;
        }
        if (e.target.matches('[data-opt-write]')) {
          progress.updateConfig({ zhWriteStep: e.target.checked });
          renderOptions();
          renderZh(Minna.router ? Minna.router.param : '');
          flashSaved();
        }
      });
    }
    renderOptions();
    if (dlg.showModal) dlg.showModal();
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
    if (!viewLevel) viewLevel = group.key;
    const prog = lesson ? learnflow.lessonProgress(lesson) : { total: 0, learned: 0, known: 0, remaining: 0 };
    const left = progress.newLeftToday();
    const learnedInLesson = vocab.wordsOf([lesson]).filter((w) => progress.cardOf(w.id)).map((w) => w.id);
    const topBar = levelTabsHtml(group);

    const activeParam = param || (Minna.router && Minna.router.current === 'learn' ? Minna.router.param : '');
    const [tool, toolParam = ''] = String(activeParam).split('/');
    if (tool === 'cards' || tool === 'quiz' || tool === 'list' || tool === 'pinyin') {
      const titles = { cards: 'Flashcard', quiz: 'Kiểm tra', list: 'Danh sách từ', pinyin: 'Bài 0: Pinyin & Thanh điệu' };
      // Trong các mục con (Flashcard, Kiểm tra…) không hiện hàng ô cấp độ.
      wrap.innerHTML = `<div class="max-w-[1120px] mx-auto">
        <div class="flex items-center gap-2 mb-4">
          <button type="button" class="btn btn-sm btn-ghost" data-go-learn>← Quay lại lộ trình Học</button>
          <span class="font-bold text-lg">${tool === 'quiz' && Number(toolParam) > 0 ? `Kiểm tra ${esc(vocab.label(Number(toolParam)))}` : titles[tool]}</span>
        </div>
        <div id="lz-sub"></div></div>`;
      const sub = byId('lz-sub');
      if (tool === 'cards') {
        // Flashcard: chỉ mở bộ thẻ của bài đã học xong. Chọn bài trong lưới; mặc định là bài xong gần nhất.
        const grp = vocab.groups.find((g) => g.key === viewLevel) || group;
        const isDone = (l) => { const p = learnflow.lessonProgress(l); return p.total > 0 && p.remaining === 0; };
        let deck = /^\d+$/.test(toolParam) && isDone(Number(toolParam)) ? Number(toolParam) : null;
        if (!deck && grp.lessons.includes(lesson) && isDone(lesson)) deck = lesson;
        if (!deck) deck = [...grp.lessons].reverse().find(isDone) || null;
        sub.innerHTML = deckSectionHtml(deck);
        const cInner = byId('c-inner');
        if (!deck) {
          sub.insertAdjacentHTML('beforeend', `<div class="card bg-base-100 shadow-md"><div class="card-body items-center text-center py-10">
            <div class="text-4xl">🔒</div>
            <p class="font-semibold">Chưa có bài nào của ${esc(grp.name)} học xong.</p>
            <p class="text-sm opacity-75">Học hết từ và làm kiểm tra một bài, bộ flashcard của bài đó sẽ mở ở đây.</p>
          </div></div>`);
          return;
        }
        sub.insertAdjacentHTML('beforeend', `<h2 class="font-bold text-lg mb-2">Flashcard ${esc(vocab.label(deck))} · đủ ${learnflow.lessonProgress(deck).total} từ</h2>`);
        if (cInner) sub.appendChild(cInner);
        Minna.views.cards.render(String(deck));
      } else if (tool === 'quiz') {
        const qInner = byId('q-inner');
        if (qInner) sub.appendChild(qInner);
        Minna.views.quiz.render(toolParam);
      } else if (tool === 'pinyin' && Minna.views.pinyin) {
        Minna.views.pinyin.render(sub);
      } else {
        sub.innerHTML = renderListTool(toolParam && /^\d+$/.test(toolParam) ? Number(toolParam) : lesson);
      }
      return;
    }

    wrap.innerHTML = `<div class="max-w-[1120px] mx-auto">
      ${topBar}
      <div class="grid gap-4 lg:grid-cols-3 items-start">
        <div class="lg:col-span-2 min-w-0">${heroHtml(lesson, group, prog, left, learnedInLesson)}</div>
        <div class="min-w-0">${sideHtml(lesson, prog, cfg)}</div>
      </div>
      ${lessonRailHtml(lesson, cfg)}
    </div>`;

    const track = byId('lz-rail-track');
    if (track && typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => {
        const cur = track.querySelector('.is-cur');
        // Chỉ cuộn ngang dải bài, không kéo cả trang xuống.
        if (cur) track.scrollLeft += cur.getBoundingClientRect().left - track.getBoundingClientRect().left - (track.clientWidth - cur.offsetWidth) / 2;
      });
    }
    if (isZh) maybeAskPinyin();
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
    renderZh(param);
  }

  function init() {
    const wrap = byId('l-zh-wrap');
    if (!wrap) return;
    wrap.addEventListener('keydown', (e) => {
      const track = e.target.closest('#lz-rail-track');
      if (!track) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -240, behavior: 'smooth' }); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: 240, behavior: 'smooth' }); }
    });

    wrap.addEventListener('click', (e) => {
      const sayBtn = e.target.closest('[data-say-id]');
      if (sayBtn) {
        const w = vocab.byId[sayBtn.dataset.sayId];
        if (w) speak(w);
        return;
      }
      if (e.target.closest('#lz-cfg-btn')) {
        openOptions();
        return;
      }
      const lvBtn = e.target.closest('[data-level]');
      if (lvBtn) {
        viewLevel = lvBtn.dataset.level;
        // Đổi cấp thì chọn luôn bài của cấp đó: bài đang học dở đầu tiên, nếu xong hết thì bài đầu.
        const lvGrp = vocab.groups.find((g) => g.key === viewLevel);
        if (lvGrp && !lvGrp.lessons.includes(learnflow.currentLesson())) {
          const ok = lvGrp.lessons.filter((l) => vocab.byLesson[l] && !(vocab.lessonLabel && vocab.lessonLabel(l).pending));
          const pick = ok.find((l) => learnflow.lessonProgress(l).remaining > 0) || ok[0];
          if (pick) {
          const key = isZh ? 'zhLessons' : 'learnLessons';
          const set = new Set(progress.config[key] || []);
          set.add(pick);
          progress.updateConfig(isZh ? { zhCurrent: pick, zhLessons: [...set].sort((a, b) => a - b) }
            : { jaCurrent: pick, learnLessons: [...set].sort((a, b) => a - b) }, { sync: false });
          }
        }
        const curTool = String((Minna.router && Minna.router.param) || '').split('/')[0];
        const keepY = window.scrollY;
        renderZh(curTool === 'cards' ? 'cards' : '');
        window.scrollTo(0, keepY);
        return;
      }
      if (e.target.closest('[data-open-pinyin]')) {
        Minna.router.go('learn', 'pinyin');
        return;
      }
      if (e.target.closest('[data-open-kana]')) {
        Minna.router.go('kanji', 'kana');
        return;
      }
      if (e.target.closest('#lz-kana-skip')) {
        progress.updateConfig({ jaKanaSkipped: true });
        renderZh('');
        return;
      }
      const pickBtn = e.target.closest('[data-lesson-pick]');
      if (pickBtn) {
        const l = Number(pickBtn.dataset.lessonPick);
        if (isZh) {
          const set = new Set(progress.config.zhLessons || []);
          set.add(l);
          progress.updateConfig({ zhCurrent: l, zhLessons: [...set].sort((a, b) => a - b) }, { sync: false });
        } else {
          const set = new Set(progress.config.learnLessons || []);
          set.add(l);
          progress.updateConfig({ jaCurrent: l, learnLessons: [...set].sort((a, b) => a - b) }, { sync: false });
        }
        renderZh('');
        const hero = wrap.querySelector('.lz-hero');
        if (hero && hero.scrollIntoView) hero.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (e.target.closest('[data-rail-prev]')) {
        const track = byId('lz-rail-track');
        if (track) track.scrollBy({ left: -240, behavior: 'smooth' });
        return;
      }
      if (e.target.closest('[data-rail-next]')) {
        const track = byId('lz-rail-track');
        if (track) track.scrollBy({ left: 240, behavior: 'smooth' });
        return;
      }
      const gramBtn = e.target.closest('[data-open-gram]');
      if (gramBtn) {
        const gKey = isZh ? `hsk${gramBtn.dataset.openGram}` : gramBtn.dataset.openGram;
        progress.updateConfig({ grammarSet: gramBtn.dataset.gramSet, grammarGroup: gKey, _gramManual: true });
        Minna.router.go('grammar');
        return;
      }
      const listenBtn = e.target.closest('[data-open-listen]');
      if (listenBtn) {
        const lid = Number(listenBtn.dataset.openListen);
        if (isZh) progress.updateConfig({ zhListenLesson: lid });
        else if (lid) progress.updateConfig({ jaListenLesson: lid });
        Minna.router.go('grammar', 'listen');
        return;
      }
      const deckBtn = e.target.closest('[data-open-deck]');
      if (deckBtn) {
        Minna.router.go('learn', `cards/${deckBtn.dataset.openDeck}`);
        return;
      }
      if (e.target.closest('[data-go-learn]')) {
        Minna.router.go('learn');
        return;
      }
      if (e.target.closest('#lz-start')) {
        Minna.views.session.start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: true });
        return;
      }
      if (e.target.closest('#lz-relearn')) {
        Minna.views.session.start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: true, all: true });
        return;
      }
      if (e.target.closest('#lz-quiz-ready')) {
        Minna.views.quiz.queueLesson(learnflow.currentLesson());
        Minna.router.go('learn', `quiz/${learnflow.currentLesson()}`);
        return;
      }
      if (e.target.closest('#lz-start-extra')) {
        Minna.views.session.start('guided', { lesson: learnflow.currentLesson(), ignoreQuota: true });
        return;
      }
      if (e.target.closest('#lz-start-next')) {
        const nextL = learnflow.advanceIfDone();
        Minna.views.session.start('guided', { lesson: nextL, ignoreQuota: false });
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
