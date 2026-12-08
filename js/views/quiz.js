/**
 * Trang "Kiểm tra": hai kiểu câu hỏi.
 *  - Chọn nghĩa (mặc định): hiện từ tiếng Nhật, chọn 1 trong 4 nghĩa tiếng Việt.
 *  - Gõ cách đọc: hiện chữ Hán và nghĩa, gõ cách đọc; romaji tự đổi sang hiragana (thư viện WanaKana).
 */
(function (Minna) {
  'use strict';

  const { byId, shuffle, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, lang, pinyin, learnflow } = Minna.core;
  const { lessonChips, bindLessonChips, speak, isSpeakKey } = Minna.ui.components;
  const isZh = lang && lang.getCode() === 'zh';
  const activeLessons = () => (isZh && learnflow
    ? [learnflow.currentLesson()].filter(Boolean)
    : progress.config.quizLessons);

  const OPTION_COUNT = 4;
  const AUTO_NEXT_MS = 900;
  let quiz = null;

  /** Tạo câu hỏi: 1 nghĩa đúng + 3 nghĩa nhiễu, ưu tiên lấy từ cùng bài. */
  function makeQuestion(word) {
    const used = new Set([word.meaning]);
    const distractors = [];
    const pools = [shuffle(vocab.byLesson[word.lesson].slice()), shuffle(vocab.all.slice())];
    for (const pool of pools) {
      for (const other of pool) {
        if (distractors.length >= OPTION_COUNT - 1) break;
        if (!used.has(other.meaning)) {
          used.add(other.meaning);
          distractors.push(other.meaning);
        }
      }
    }
    return { id: word.id, options: shuffle([word.meaning, ...distractors]), picked: null };
  }

  /** Tạo câu hỏi ngược: hiện nghĩa tiếng Việt, chọn 1 trong 4 từ (chữ Hán). */
  function makeReverseQuestion(word) {
    const labelOf = (w) => w.kanji || w.reading;
    const answer = labelOf(word);
    const used = new Set([answer]);
    const distractors = [];
    const pools = [shuffle(vocab.byLesson[word.lesson].slice()), shuffle(vocab.all.slice())];
    for (const pool of pools) {
      for (const other of pool) {
        if (distractors.length >= OPTION_COUNT - 1) break;
        const lbl = labelOf(other);
        if (!used.has(lbl)) {
          used.add(lbl);
          distractors.push(lbl);
        }
      }
    }
    return { id: word.id, options: shuffle([answer, ...distractors]), answer, picked: null };
  }

  /* ---------- gõ cách đọc ---------- */

  const kana = window.wanakana;
  const KANA_ONLY = /^[\u3040-\u309f\u30a0-\u30ffー]+$/;

  /** Bỏ ký tự không phải kana (～, khoảng trắng, dấu câu) và đổi katakana sang hiragana để so sánh. */
  const clean = (s) => kana.toHiragana(String(s).replace(/[～〜~\s、。・？?！!…－\-]/g, ''), { passRomaji: true });

  /** Các cách đọc được chấp nhận: tách theo "／", phần trong [ ] có hoặc không đều được. */
  function readingsOf(word) {
    const out = new Set();
    for (const alt of word.reading.split(/[／/]/)) {
      out.add(clean(alt.replace(/[[\]]/g, '')));
      out.add(clean(alt.replace(/\[[^\]]*\]/g, '')));
    }
    return [...out].filter((r) => KANA_ONLY.test(r));
  }

  const typeable = (word) => (isZh ? Boolean(word.reading && word.reading.trim()) : readingsOf(word).length > 0);

  const checkTypeAnswer = (word, input) => (isZh
    ? pinyin.matches(input || '', word.reading)
    : readingsOf(word).includes(clean(kana.toKana(input || ''))));

  const isCorrect = (q) => {
    if (q.mode !== 'type') return q.picked === vocab.byId[q.id].meaning;
    return checkTypeAnswer(vocab.byId[q.id], q.picked || '');
  };

  /* ---------- màn hình chọn đề ---------- */

  function showSetup() {
    quiz = null;
    byId('q-run').hidden = true;
    byId('q-setup').hidden = false;
    render();
  }

  function render() {
    if (quiz) return;
    const lessons = activeLessons();
    byId('q-chips').hidden = isZh;
    const tabs = document.querySelector('#q-setup [role="tablist"]');
    if (tabs) tabs.hidden = isZh;
    if (!isZh) byId('q-chips').innerHTML = lessonChips(lessons, 'known');
    byId('q-n').value = String(progress.config.quizSize);
    const mode = progress.config.quizMode === 'type' ? 'type' : 'choice';
    document.querySelectorAll('input[name=qmode]').forEach((r) => { r.checked = r.value === mode; });
  }

  function startFromSetup() {
    const cfg = progress.config;
    const lessons = activeLessons();
    const source = document.querySelector('input[name=qsrc]:checked').value;
    const msg = byId('q-msg');
    if (!lessons.length) {
      msg.textContent = 'Chọn ít nhất một bài.';
      return;
    }
    let pool = vocab.wordsOf(lessons);
    if (source === 'learned') pool = pool.filter((w) => progress.cardOf(w.id));
    const mode = cfg.quizMode === 'type' ? 'type' : 'choice';
    if (mode === 'type') pool = pool.filter(typeable);
    if (!pool.length) {
      msg.textContent = 'Các bài đã chọn chưa có từ nào đã học. Chọn "Mọi từ trong bài" hoặc học trước.';
      return;
    }
    msg.textContent = '';
    start(shuffle(pool.map((w) => w.id)).slice(0, cfg.quizSize), mode);
  }

  function start(ids, mode = 'choice') {
    const make = (id) => (mode === 'type' ? { id, mode, picked: null } : { ...makeQuestion(vocab.byId[id]), mode });
    quiz = { questions: ids.map(make), index: 0, correct: 0, mode };
    byId('q-setup').hidden = true;
    byId('q-run').hidden = false;
    renderQuestion();
  }

  /** Kiểm tra ngay một nhóm từ (ví dụ các từ vừa học xong), kiểu chọn nghĩa. */
  function startWith(ids) {
    if (!ids.length) return;
    start(shuffle(ids.slice()), 'choice');
    Minna.router.go('quiz');
  }

  /* ---------- làm bài ---------- */

  function renderQuestion() {
    const q = quiz.questions[quiz.index];
    if (q.mode === 'type') return renderTyping(q);
    const word = vocab.byId[q.id];
    const total = quiz.questions.length;
    byId('q-run').innerHTML = `
      <div class="flex justify-between text-sm opacity-80 mb-2"><span>Câu ${quiz.index + 1}/${total}</span><span data-role="score">Đúng ${quiz.correct}</span></div>
      <progress class="progress progress-primary w-full mb-4" value="${quiz.index}" max="${total}"></progress>
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center py-10">
          <div class="big jp">${esc(word.kanji || word.reading)}</div>
          ${word.kanji ? `<div class="kana jp">${esc(word.reading)}</div>` : ''}
          <span class="badge badge-ghost mt-3">${esc(vocab.label(word.lesson))} · Chọn nghĩa đúng</span>
        </div>
      </div>
      <div class="qopts">
        ${q.options.map((opt, i) => `<button class="btn btn-outline" data-option="${i}"><kbd class="kbd kbd-sm">${i + 1}</kbd><span>${esc(opt)}</span></button>`).join('')}
      </div>
      <div class="grid grid-cols-2 gap-2 mt-4">
        <button class="btn btn-ghost" data-action="quit">Dừng kiểm tra</button>
        <button class="btn btn-primary" data-action="next" hidden>Câu tiếp (Enter) →</button>
      </div>`;
  }

  /** Câu gõ cách đọc: có chữ Hán thì hiện chữ Hán và nghĩa, từ chỉ có kana thì hiện nghĩa. */
  function renderTyping(q) {
    const word = vocab.byId[q.id];
    const total = quiz.questions.length;
    byId('q-run').innerHTML = `
      <div class="flex justify-between text-sm opacity-80 mb-2"><span>Câu ${quiz.index + 1}/${total}</span><span data-role="score">Đúng ${quiz.correct}</span></div>
      <progress class="progress progress-primary w-full mb-4" value="${quiz.index}" max="${total}"></progress>
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center py-8">
          ${word.kanji ? `<div class="big jp">${esc(word.kanji)}</div><div class="text-lg mt-1">${esc(word.meaning)}</div>`
            : `<div class="text-2xl font-semibold">${esc(word.meaning)}</div><div class="text-sm opacity-70 mt-1">Từ viết bằng kana</div>`}
          <span class="badge badge-ghost mt-3">${esc(vocab.label(word.lesson))} · Gõ cách đọc</span>
        </div>
      </div>
      <form class="mt-4 flex gap-2" data-role="typing" autocomplete="off">
        <input class="input input-lg w-full ${isZh ? '' : 'jp'}" data-role="answer" lang="${isZh ? 'zh-CN' : 'ja'}" autocapitalize="off" autocorrect="off" spellcheck="false"
          placeholder="${isZh ? 'Gõ pinyin, ví dụ: ni3hao3, nǐhǎo hoặc nihao' : 'Gõ romaji, ví dụ: taberu'}" aria-label="Cách đọc">
        <button class="btn btn-lg btn-primary" type="submit">Trả lời</button>
      </form>
      <p class="text-sm opacity-70 mt-2">${isZh
        ? 'Gõ pinyin có dấu (nǐhǎo), số thanh (ni3hao3) hoặc không dấu (nihao). Bỏ trống rồi Enter nếu không nhớ.'
        : 'Gõ <span class="jp">nn</span> cho <span class="jp">ん</span>, chữ hoa cho katakana (ví dụ <span class="jp">KOHI-</span> → <span class="jp">コヒー</span>). Bỏ trống rồi Enter nếu không nhớ.'}</p>
      <div data-role="feedback" class="mt-3"></div>
      <div class="grid grid-cols-2 gap-2 mt-4">
        <button class="btn btn-ghost" data-action="quit">Dừng kiểm tra</button>
        <button class="btn btn-primary" data-action="next" hidden>Câu tiếp (Enter) →</button>
      </div>`;
    const input = byId('q-run').querySelector('[data-role="answer"]');
    if (!isZh) kana.bind(input, { IMEMode: true });
    input.focus();
  }

  function submitTyping() {
    const q = quiz.questions[quiz.index];
    if (q.picked !== null) return;
    const run = byId('q-run');
    const input = run.querySelector('[data-role="answer"]');
    q.picked = isZh ? input.value.trim() : kana.toKana(input.value.trim());
    input.disabled = true;
    run.querySelector('[data-role="typing"] button').disabled = true;
    const correct = isCorrect(q);
    if (correct) quiz.correct += 1;
    progress.recordQuizAnswer(q.id, correct);
    if (isZh) {
      if (!correct && progress.recordMistake) {
        const kind = Minna.core.pinyin && Minna.core.pinyin.typeMistakeKind
          ? Minna.core.pinyin.typeMistakeKind(vocab.byId[q.id], q.picked || '')
          : 'read';
        progress.recordMistake(q.id, kind);
      } else if (correct && progress.recordCorrect) {
        progress.recordCorrect(q.id);
      }
    }
    const word = vocab.byId[q.id];
    input.classList.add(correct ? 'input-success' : 'input-error');
    run.querySelector('[data-role="feedback"]').innerHTML = correct
      ? `<div class="alert alert-success"><span>Đúng rồi! <span class="jp font-semibold">${esc(word.reading)}</span></span></div>`
      : `<div class="alert alert-error"><span>Chưa đúng. Đáp án: <span class="jp font-semibold text-lg">${esc(word.reading)}</span>${word.kanji ? ` <span class="jp">（${esc(word.kanji)}）</span>` : ''}</span></div>`;
    run.querySelector('[data-role="score"]').textContent = `Đúng ${quiz.correct}`;
    const nextBtn = run.querySelector('[data-action="next"]');
    nextBtn.hidden = false;
    nextBtn.focus();
    if (correct) {
      setTimeout(() => { if (quiz && !quiz.finished && quiz.questions[quiz.index] === q) next(); }, AUTO_NEXT_MS);
    }
  }

  function pick(optionIndex) {
    const q = quiz.questions[quiz.index];
    if (q.picked !== null) return;
    q.picked = q.options[optionIndex];
    const correct = isCorrect(q);
    if (correct) quiz.correct += 1;
    progress.recordQuizAnswer(q.id, correct);
    if (isZh) {
      if (!correct && progress.recordMistake) progress.recordMistake(q.id, 'meaning');
      else if (correct && progress.recordCorrect) progress.recordCorrect(q.id);
    }

    const run = byId('q-run');
    const rightAnswer = vocab.byId[q.id].meaning;
    run.querySelectorAll('[data-option]').forEach((btn, i) => {
      btn.disabled = true;
      if (q.options[i] === rightAnswer) btn.classList.replace('btn-outline', 'btn-success');
      else if (i === optionIndex) btn.classList.replace('btn-outline', 'btn-error');
    });
    run.querySelector('[data-role="score"]').textContent = `Đúng ${quiz.correct}`;
    const nextBtn = run.querySelector('[data-action="next"]');
    nextBtn.hidden = false;
    nextBtn.focus();

    if (correct) {
      setTimeout(() => { if (quiz && !quiz.finished && quiz.questions[quiz.index] === q) next(); }, AUTO_NEXT_MS);
    }
  }

  function next() {
    if (!quiz || quiz.finished) return;
    if (quiz.index + 1 >= quiz.questions.length) return finish();
    quiz.index += 1;
    renderQuestion();
  }

  function quit() {
    const answeredCurrent = quiz.questions[quiz.index].picked !== null;
    quiz.questions = quiz.questions.slice(0, quiz.index + (answeredCurrent ? 1 : 0));
    finish();
  }

  function finish() {
    const finished = quiz;
    const answered = quiz.questions.filter((q) => q.picked !== null);
    const wrong = answered.filter((q) => !isCorrect(q));
    const right = answered.length - wrong.length;
    const percent = answered.length ? Math.round((right / answered.length) * 100) : 0;
    const wrongIds = wrong.map((q) => q.id);

    const wrongTable = wrong.length ? `
      <div class="card bg-base-100 shadow-md mt-4"><div class="card-body"><h2 class="card-title">Các câu sai</h2>
        <div class="overflow-x-auto"><table class="table"><thead><tr><th>Từ</th><th>${finished.mode === 'type' ? 'Bạn gõ' : 'Bạn chọn'}</th><th>Đáp án đúng</th></tr></thead><tbody>
        ${wrong.map((q) => {
          const w = vocab.byId[q.id];
          return `<tr><td class="jp">${esc(w.kanji || w.reading)}${w.kanji ? `<br><small>${esc(w.reading)}</small>` : ''}</td>
            <td class="text-error ${q.mode === 'type' ? 'jp' : ''}">${esc(q.picked || '(bỏ trống)')}</td>
            <td class="text-success font-semibold ${q.mode === 'type' ? 'jp' : ''}">${esc(q.mode === 'type' ? w.reading : w.meaning)}</td></tr>`;
        }).join('')}
        </tbody></table></div>
      </div></div>` : '';

    byId('q-run').innerHTML = `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center">
          <span class="opacity-70 font-semibold">Kết quả</span>
          <div class="radial-progress ${percent >= 80 ? 'text-success' : percent >= 50 ? 'text-warning' : 'text-error'} my-2" style="--value:${percent};--size:8rem;--thickness:0.7rem" role="progressbar" aria-valuenow="${percent}">
            <span class="text-2xl font-bold">${percent}%</span>
          </div>
          <div class="text-3xl font-bold">${right}/${answered.length}</div>
          <p class="opacity-80">${wrong.length ? `${wrong.length} từ sai đã vào lịch ôn` : 'Tuyệt vời, không sai câu nào!'}</p>
        </div>
      </div>
      ${wrongTable}
      <div class="grid grid-cols-2 gap-2 mt-4">
        ${wrong.length ? '<button class="btn btn-error" data-action="redo">Làm lại các câu sai</button>' : '<span></span>'}
        <button class="btn btn-primary" data-action="new">Làm bài kiểm tra mới</button>
      </div>`;
    quiz = { finished: true, wrongIds, mode: finished.mode };
  }

  function onKey(e) {
    if (!quiz || quiz.finished) return;
    const q = quiz.questions[quiz.index];
    if (q.mode === 'type') {
      // Lúc đang gõ thì Enter do form xử lý; sau khi trả lời, Enter sang câu tiếp.
      if (e.key === 'Enter' && q.picked !== null) { e.preventDefault(); next(); }
      return;
    }
    if (isSpeakKey(e)) speak(vocab.byId[q.id]);
    else if (['1', '2', '3', '4'].includes(e.key) && q.picked === null) pick(Number(e.key) - 1);
    else if (e.key === 'Enter' && q.picked !== null) {
      e.preventDefault();
      next();
    }
  }

  function init() {
    bindLessonChips(byId('q-chips'), 'quizLessons', render);
    byId('q-n').addEventListener('change', (e) => progress.updateConfig({ quizSize: Number(e.target.value) }));
    byId('q-go').addEventListener('click', startFromSetup);
    document.querySelectorAll('input[name=qmode]').forEach((r) => r.addEventListener('change', () => {
      if (r.checked) progress.updateConfig({ quizMode: r.value });
    }));
    byId('q-run').addEventListener('submit', (e) => {
      e.preventDefault();
      if (quiz && !quiz.finished) submitTyping();
    });
    byId('q-run').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.option !== undefined) return pick(Number(btn.dataset.option));
      const action = btn.dataset.action;
      if (action === 'next') next();
      else if (action === 'quit') quit();
      else if (action === 'redo') start(shuffle(quiz.wrongIds.slice()), quiz.mode);
      else if (action === 'new') showSetup();
    });
  }

  Minna.views.quiz = { init, render, onKey, startWith, makeQuestion, makeReverseQuestion, checkTypeAnswer, typeable };
})(window.Minna);
