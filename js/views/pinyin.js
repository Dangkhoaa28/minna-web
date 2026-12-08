/** Bài 0: Pinyin và thanh điệu cho người mới bắt đầu (công cụ #learn/pinyin). */
(function (Minna) {
  'use strict';

  const { escapeHtml: esc } = Minna.core.utils;
  const { progress } = Minna.core;
  const { speak, tonedPinyinHtml, isSpeakKey } = Minna.ui.components;

  const TONE_LABELS = { 1: 'Thanh 1', 2: 'Thanh 2', 3: 'Thanh 3', 4: 'Thanh 4', 5: 'Thanh nhẹ' };
  const TONE_PATHS = {
    1: '<line x1="6" y1="6" x2="42" y2="6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    2: '<line x1="6" y1="18" x2="42" y2="6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    3: '<polyline points="6,15 22,24 42,10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
    4: '<line x1="6" y1="5" x2="42" y2="23" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
    5: '<circle cx="24" cy="14" r="3.5" fill="currentColor"/>',
  };

  function toneSvg(t) {
    const path = TONE_PATHS[t] || '';
    return `<svg class="py-tone-svg py-t${t}" viewBox="0 0 48 28" width="48" height="28" aria-hidden="true">
      <line x1="4" y1="5" x2="44" y2="5" stroke="currentColor" stroke-opacity="0.14" stroke-width="1"/>
      <line x1="4" y1="23" x2="44" y2="23" stroke="currentColor" stroke-opacity="0.14" stroke-width="1"/>
      ${path}
    </svg>`;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let hostEl = null;
  let step = 0; // 0..screens.length (last = quiz)
  let quiz = null; // { items, idx, correct, answered, done }

  function data() {
    return window.PINYIN_LESSON_ZH || { screens: [], quiz: [] };
  }

  function startQuiz() {
    quiz = { items: shuffle(data().quiz), idx: 0, correct: 0, answered: null, done: false };
    render();
    const first = quiz.items[0];
    if (first) speak({ kanji: first.zh, reading: first.py });
  }

  function answerQuiz(optIdx) {
    if (!quiz || quiz.done || quiz.answered !== null) return;
    const q = quiz.items[quiz.idx];
    const picked = q.options[optIdx];
    const ok = picked === q.answer;
    if (ok) quiz.correct += 1;
    quiz.answered = { ok, picked };
    render();
  }

  function nextQuiz() {
    if (!quiz || quiz.answered === null) return;
    if (quiz.idx + 1 < quiz.items.length) {
      quiz.idx += 1;
      quiz.answered = null;
      render();
      const q = quiz.items[quiz.idx];
      if (q) speak({ kanji: q.zh, reading: q.py });
    } else {
      quiz.done = true;
      if (progress.pinyinResult) progress.pinyinResult(quiz.correct, quiz.items.length);
      render();
    }
  }

  function renderToneChart() {
    const cards = [
      { t: 1, ex: 'mā', zh: '妈妈', py: 'māma', note: 'Cao, ngang đều' },
      { t: 2, ex: 'má', zh: '麻', py: 'má', note: 'Đi lên (như sắc)' },
      { t: 3, ex: 'mǎ', zh: '马', py: 'mǎ', note: 'Xuống rồi lên (như hỏi)' },
      { t: 4, ex: 'mà', zh: '骂', py: 'mà', note: 'Rơi mạnh (như nặng)' },
      { t: 5, ex: 'ma', zh: '吗', py: 'ma', note: 'Nhẹ, ngắn' },
    ];
    return `<div class="grid grid-cols-2 sm:grid-cols-5 gap-2 my-3">
      ${cards.map((c) => `
        <button type="button" class="btn btn-outline h-auto py-2.5 px-2 flex-col gap-1" data-py-say="${esc(c.zh)}" data-py-rd="${esc(c.py)}">
          ${toneSvg(c.t)}
          <span class="font-bold py-t${c.t}">${esc(c.ex)}</span>
          <span class="text-xs opacity-70 font-normal">${esc(c.note)}</span>
        </button>`).join('')}
    </div>`;
  }

  function renderScreen(scr, totalScreens) {
    const exHtml = (scr.examples || []).length ? `
      <div class="mt-4">
        <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-2">Bấm để nghe ví dụ (phím A nghe mẫu đầu)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${scr.examples.map((ex) => `
            <button type="button" class="flex items-center justify-between gap-2 p-2.5 rounded-box bg-base-200 hover:bg-base-300 text-left transition-colors" data-py-say="${esc(ex.zh)}" data-py-rd="${esc(ex.py)}">
              <div class="min-w-0">
                <span class="jp text-lg font-bold mr-2">${esc(ex.zh)}</span>
                <span class="font-semibold mr-2">${tonedPinyinHtml ? tonedPinyinHtml(ex.py) : esc(ex.py)}</span>
                <span class="text-sm opacity-75">${esc(ex.vi)}</span>
              </div>
              <span class="btn btn-xs btn-circle btn-ghost shrink-0" aria-hidden="true">🔊</span>
            </button>`).join('')}
        </div>
      </div>` : '';

    return `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body">
          <div class="flex items-center justify-between gap-2 text-xs opacity-70 mb-1">
            <span>Bài 0: Pinyin &amp; Thanh điệu</span>
            <span>Màn ${step + 1}/${totalScreens}</span>
          </div>
          <progress class="progress progress-primary w-full mb-3" value="${step + 1}" max="${totalScreens}"></progress>
          <h2 class="card-title text-xl">${esc(scr.title)}</h2>
          ${scr.subtitle ? `<p class="text-sm opacity-70 -mt-1 mb-2">${esc(scr.subtitle)}</p>` : ''}
          ${scr.showToneChart ? renderToneChart() : ''}
          <div class="py-body">${scr.body}</div>
          ${exHtml}
          <div class="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-base-300">
            <button type="button" class="btn btn-outline" data-py-act="prev" ${step === 0 ? 'disabled' : ''}>← Quay lại</button>
            <button type="button" class="btn btn-primary" data-py-act="next">${step + 1 < data().screens.length ? 'Tiếp →' : 'Làm bài tập nghe →'}</button>
          </div>
        </div>
      </div>`;
  }

  function renderQuiz(totalScreens) {
    if (!quiz) return '';
    if (quiz.done) {
      const total = quiz.items.length;
      const pct = Math.round((quiz.correct / total) * 100);
      const passed = pct >= 80;
      return `
        <div class="card bg-base-100 shadow-md">
          <div class="card-body items-center text-center py-8">
            <div class="text-5xl mb-2">${passed ? '🎉' : '🎧'}</div>
            <h2 class="card-title text-2xl">${passed ? 'Hoàn thành Bài 0!' : 'Cần luyện thêm một chút'}</h2>
            <p class="text-base opacity-80">Bạn trả lời đúng <b>${quiz.correct}/${total}</b> câu (${pct}%). ${passed ? 'Bạn đã sẵn sàng vào Bài 1!' : 'Cần đạt tối thiểu 80% để hoàn thành. Bạn nên xem lại màn 2 (Thanh điệu).'}</p>
            <div class="flex flex-wrap justify-center gap-2 mt-4">
              ${passed ? '<button type="button" class="btn btn-primary" data-py-act="go-lesson1">Vào Bài 1 →</button>' : '<button type="button" class="btn btn-outline" data-py-act="review-tones">Xem lại Thanh điệu</button>'}
              <button type="button" class="btn ${passed ? 'btn-outline' : 'btn-primary'}" data-py-act="retry-quiz">Làm lại bài tập</button>
            </div>
          </div>
        </div>`;
    }

    const q = quiz.items[quiz.idx];
    const promptText = q.type === 'tone'
      ? 'Nghe và chọn thanh điệu đúng:'
      : 'Nghe và chọn pinyin đúng:';
    const ansText = q.type === 'tone' ? TONE_LABELS[q.answer] : q.answer;
    const optsHtml = q.options.map((opt, i) => {
      let cls = 'btn-outline';
      if (quiz.answered) {
        if (opt === q.answer) cls = 'btn-success';
        else if (opt === quiz.answered.picked && !quiz.answered.ok) cls = 'btn-error';
      }
      if (q.type === 'tone') {
        return `<button type="button" class="btn ${cls} h-auto py-3 flex-col gap-1" data-py-opt="${i}" ${quiz.answered ? 'disabled' : ''}>
          ${toneSvg(opt)}
          <span class="font-bold py-t${opt}">${TONE_LABELS[opt]} <kbd class="kbd kbd-xs ml-1">${i + 1}</kbd></span>
        </button>`;
      }
      return `<button type="button" class="btn ${cls} btn-lg" data-py-opt="${i}" ${quiz.answered ? 'disabled' : ''}>
        <span class="font-bold">${esc(opt)}</span>
        <kbd class="kbd kbd-xs ml-2">${i + 1}</kbd>
      </button>`;
    }).join('');

    return `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body">
          <div class="flex items-center justify-between gap-2 text-xs opacity-70 mb-1">
            <span>Bài tập nghe (${totalScreens}/${totalScreens})</span>
            <span>Câu ${quiz.idx + 1}/${quiz.items.length} · Đúng ${quiz.correct}</span>
          </div>
          <progress class="progress progress-primary w-full mb-3" value="${quiz.idx + 1}" max="${quiz.items.length}"></progress>
          <p class="font-semibold text-base">${promptText}</p>
          <div class="flex flex-col items-center gap-2 my-3">
            <button type="button" class="btn btn-primary btn-lg gap-2" data-py-act="say-q">🔊 Nghe lại <kbd class="kbd kbd-xs">A</kbd></button>
            ${quiz.answered ? `<div class="text-sm opacity-80"><span class="jp text-lg font-bold mr-1">${esc(q.zh)}</span> <b>${tonedPinyinHtml ? tonedPinyinHtml(q.py) : esc(q.py)}</b> · ${esc(q.vi)}</div>` : ''}
          </div>
          <div class="grid grid-cols-2 gap-2.5">${optsHtml}</div>
          ${quiz.answered ? `
            <div class="alert ${quiz.answered.ok ? 'alert-success' : 'alert-warning'} mt-4">
              <span>${quiz.answered.ok ? '✓ Chính xác!' : `✕ Chưa đúng. Đáp án đúng là <b>${esc(ansText)}</b> (${esc(q.py)}).`}</span>
            </div>
            <button type="button" class="btn btn-primary btn-block mt-3" data-py-act="next-q">${quiz.idx + 1 < quiz.items.length ? 'Câu tiếp →' : 'Xem kết quả →'}</button>
          ` : ''}
          <div class="flex justify-between mt-4 pt-3 border-t border-base-300">
            <button type="button" class="btn btn-sm btn-ghost" data-py-act="prev">← Quay lại màn 6</button>
          </div>
        </div>
      </div>`;
  }

  function render(host) {
    if (host) hostEl = host;
    if (!hostEl) return;
    const screens = data().screens;
    const total = screens.length + 1;
    if (step < screens.length) {
      hostEl.innerHTML = renderScreen(screens[step], total);
    } else {
      if (!quiz) {
        startQuiz();
        return;
      }
      hostEl.innerHTML = renderQuiz(total);
    }
    if (!hostEl.dataset.pyBound) {
      hostEl.dataset.pyBound = '1';
      hostEl.addEventListener('click', (e) => {
        const sayBtn = e.target.closest('[data-py-say]');
        if (sayBtn) {
          speak({ kanji: sayBtn.dataset.pySay, reading: sayBtn.dataset.pyRd });
          return;
        }
        const optBtn = e.target.closest('[data-py-opt]');
        if (optBtn) {
          answerQuiz(Number(optBtn.dataset.pyOpt));
          return;
        }
        const actBtn = e.target.closest('[data-py-act]');
        if (!actBtn) return;
        const act = actBtn.dataset.pyAct;
        if (act === 'prev') {
          if (step > 0) { step -= 1; quiz = null; render(); }
        } else if (act === 'next') {
          step += 1;
          if (step >= data().screens.length) startQuiz();
          else render();
        } else if (act === 'say-q') {
          const q = quiz && quiz.items[quiz.idx];
          if (q) speak({ kanji: q.zh, reading: q.py });
        } else if (act === 'next-q') {
          nextQuiz();
        } else if (act === 'retry-quiz') {
          startQuiz();
        } else if (act === 'review-tones') {
          step = 1;
          quiz = null;
          render();
        } else if (act === 'go-lesson1') {
          Minna.router.go('learn');
        }
      });
    }
  }

  function onKey(e, onButton) {
    const screens = data().screens;
    if (step < screens.length) {
      if (isSpeakKey(e)) {
        const ex = screens[step] && screens[step].examples && screens[step].examples[0];
        if (ex) speak({ kanji: ex.zh, reading: ex.py });
      } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !onButton)) {
        e.preventDefault();
        step += 1;
        if (step >= screens.length) startQuiz();
        else render();
      } else if (e.key === 'ArrowLeft' && step > 0) {
        e.preventDefault();
        step -= 1;
        render();
      }
      return;
    }
    if (!quiz || quiz.done) return;
    if (isSpeakKey(e)) {
      const q = quiz.items[quiz.idx];
      if (q) speak({ kanji: q.zh, reading: q.py });
    } else if (!quiz.answered && ['1', '2', '3', '4'].includes(e.key)) {
      answerQuiz(Number(e.key) - 1);
    } else if (quiz.answered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
      e.preventDefault();
      nextQuiz();
    }
  }

  function reset() {
    step = 0;
    quiz = null;
  }

  Minna.views.pinyin = { render, onKey, reset };
})(window.Minna);
