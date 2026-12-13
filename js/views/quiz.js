/**
 * Trang "Kiểm tra": bốn dạng câu hỏi, trộn ngẫu nhiên theo tỉ lệ % người dùng đặt (config.quizMix).
 *  - Chọn nghĩa: hiện từ, chọn 1 trong 4 nghĩa tiếng Việt.
 *  - Nghe chọn từ: nghe phát âm, chọn đúng từ trong 4 từ.
 *  - Gõ cách đọc: hiện chữ Hán và nghĩa, gõ cách đọc; romaji tự đổi sang hiragana (thư viện WanaKana).
 *  - Điền từ vào câu: câu ví dụ của từ bị che chỗ trống, chọn từ đúng để điền.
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
  const TYPES = ['meaning', 'listen', 'type', 'sentence'];
  const TYPE_LABEL = { meaning: 'Chọn nghĩa', listen: 'Nghe chọn từ', type: 'Gõ cách đọc', sentence: 'Điền từ vào câu', listenMeaning: 'Nghe chọn nghĩa' };
  const TYPE_HINT = { meaning: 'nhìn từ, chọn nghĩa', listen: 'nghe, chọn từ đúng', type: isZh ? 'tự gõ pinyin' : 'tự gõ romaji', sentence: 'chọn từ cho chỗ trống' };
  const DEFAULT_MIX = { meaning: 25, listen: 25, type: 25, sentence: 25 };
  const AUTO_NEXT_MS = 900;
  let quiz = null;
  let queuedLesson = null;

  /** Tạo câu hỏi: 1 nghĩa đúng + 3 nghĩa nhiễu, ưu tiên lấy từ cùng bài. */
  function makeQuestion(word) {
    const used = new Set([word.meaning]);
    const distractors = [];
    const pools = [shuffle((vocab.byLesson[word.lesson] || []).slice()), shuffle(vocab.all.slice())];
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
    const pools = [shuffle((vocab.byLesson[word.lesson] || []).slice()), shuffle(vocab.all.slice())];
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

  /* ---------- điền từ vào câu ví dụ ---------- */

  /** Các dạng của từ có thể xuất hiện trong câu: bỏ ～ và phần trong [ ] / ( ), thêm gốc của động từ ます và tính từ. */
  function formsOf(text) {
    const base = String(text || '').replace(/\[[^\]]*\]|[（(][^）)]*[）)]|[～〜~]/g, '').split(/[／/、,]/)[0].trim();
    if (!base) return [];
    const out = [base];
    if (base.endsWith('ます')) out.push(base.slice(0, -2));
    else if (base.length > 2 && /[いしきちりみびにぎ]$/.test(base)) out.push(base.slice(0, -1));
    if (/^[^\u3040-\u30ff]+[\u3040-\u309f]+$/.test(base)) out.push(base.replace(/[\u3040-\u309f]+$/, ''));
    return out.filter((f) => f.length > 0);
  }

  /** Câu ví dụ của từ với chỗ trống thay cho từ đó; null nếu từ không có câu ví dụ hoặc không tìm thấy từ trong câu. */
  function sentenceBlank(word) {
    if (isZh || !word || !Array.isArray(word.ex) || !word.ex[0]) return null;
    const sentence = word.ex[0];
    const forms = [...formsOf(word.kanji), ...formsOf(word.reading)].sort((a, b) => b.length - a.length);
    const hit = forms.find((f) => sentence.includes(f));
    if (!hit) return null;
    const i = sentence.indexOf(hit);
    return { before: sentence.slice(0, i), after: sentence.slice(i + hit.length), hidden: hit, vi: word.ex[2] || '' };
  }

  /** Câu điền từ: câu có chỗ trống + 4 từ để chọn. */
  function makeSentenceQuestion(word) {
    const blank = sentenceBlank(word);
    if (!blank) return null;
    return { ...makeReverseQuestion(word), blank };
  }

  /** HTML câu có chỗ trống (sau khi trả lời thì hiện chữ đã che). */
  function blankHtml(blank, revealed) {
    const gap = revealed
      ? `<span class="q-blank is-shown">${esc(blank.hidden)}</span>`
      : '<span class="q-blank">＿＿＿</span>';
    return `<div class="jp text-2xl leading-relaxed">${esc(blank.before)}${gap}${esc(blank.after)}</div>${blank.vi ? `<div class="text-sm opacity-75 mt-2">${esc(blank.vi)}</div>` : ''}`;
  }

  /* ---------- tỉ lệ các dạng câu hỏi ---------- */

  /** Tỉ lệ % đang đặt (đủ 4 dạng, số nguyên ≥ 0); tất cả bằng 0 thì về mặc định. */
  function getMix(cfg = progress.config) {
    const raw = (cfg && cfg.quizMix) || DEFAULT_MIX;
    const mix = {};
    for (const t of TYPES) mix[t] = Math.max(0, Math.round(Number(raw[t]) || 0));
    return TYPES.some((t) => mix[t] > 0) ? mix : { ...DEFAULT_MIX };
  }

  /** Từ này làm được dạng câu hỏi `type` không. */
  function canAsk(word, type) {
    if (type === 'type') return typeable(word);
    if (type === 'sentence') return Boolean(sentenceBlank(word));
    return true;
  }

  /**
   * Chia dạng câu hỏi cho từng từ theo đúng tỉ lệ (làm tròn theo phần dư lớn nhất), xáo ngẫu nhiên.
   * Từ nào không làm được dạng được chia (không gõ được, không có câu ví dụ) thì đổi sang dạng khác có tỉ lệ > 0, nếu không thì Chọn nghĩa.
   * Trả về mảng dạng cùng độ dài với `words`.
   */
  function planTypes(words, mix = getMix(), rand = Math.random) {
    const n = words.length;
    const sum = TYPES.reduce((a, t) => a + mix[t], 0) || 1;
    const exact = TYPES.map((t) => ({ t, v: (mix[t] / sum) * n }));
    const counts = Object.fromEntries(exact.map(({ t, v }) => [t, Math.floor(v)]));
    let left = n - TYPES.reduce((a, t) => a + counts[t], 0);
    for (const { t } of exact.slice().sort((a, b) => (b.v % 1) - (a.v % 1))) {
      if (left <= 0) break;
      if (mix[t] > 0) { counts[t] += 1; left -= 1; }
    }
    const bag = TYPES.flatMap((t) => Array(counts[t]).fill(t));
    while (bag.length < n) bag.push('meaning');
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const enabled = TYPES.filter((t) => mix[t] > 0);
    return words.map((w, i) => {
      if (canAsk(w, bag[i])) return bag[i];
      const alt = enabled.filter((t) => canAsk(w, t));
      return alt.length ? alt[Math.floor(rand() * alt.length)] : 'meaning';
    });
  }

  /** Ô đặt tỉ lệ % cho 4 dạng câu hỏi (dùng ở trang Kiểm tra và Tuỳ chọn học). */
  function mixEditorHtml(mix = getMix()) {
    const total = TYPES.reduce((a, t) => a + mix[t], 0);
    return `<div class="q-mix">
      ${TYPES.filter((t) => !(isZh && t === 'sentence')).map((t) => `<label class="q-mix-row">
        <span class="min-w-0"><b class="text-sm">${TYPE_LABEL[t]}</b><small class="block text-xs opacity-65">${TYPE_HINT[t]}</small></span>
        <input type="range" min="0" max="100" step="5" value="${mix[t]}" class="range range-primary range-xs" data-mix="${t}" aria-label="${TYPE_LABEL[t]} (%)">
        <span class="text-sm font-semibold w-12 text-right" data-mix-val="${t}">${total ? Math.round((mix[t] / total) * 100) : 0}%</span>
      </label>`).join('')}
      <p class="text-xs opacity-65">Kéo để đặt tỉ lệ mỗi dạng. Câu hỏi được chia ngẫu nhiên theo tỉ lệ này; từ nào không làm được dạng đó (ví dụ không có câu ví dụ) sẽ đổi sang dạng khác.</p>
    </div>`;
  }

  /** Xử lý khi kéo thanh tỉ lệ trong `root`; trả về true nếu là thanh tỉ lệ. */
  function onMixInput(e, root) {
    const el = e.target.closest && e.target.closest('[data-mix]');
    if (!el) return false;
    const mix = { ...getMix() };
    for (const inp of root.querySelectorAll('[data-mix]')) mix[inp.dataset.mix] = Number(inp.value) || 0;
    if (isZh) mix.sentence = 0;
    const total = TYPES.reduce((a, t) => a + mix[t], 0);
    for (const t of TYPES) {
      const v = root.querySelector(`[data-mix-val="${t}"]`);
      if (v) v.textContent = `${total ? Math.round((mix[t] / total) * 100) : 0}%`;
    }
    if (e.type === 'change') progress.updateConfig({ quizMix: total ? mix : { ...DEFAULT_MIX } });
    return true;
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

  /** Đáp án đúng để hiện (nghĩa, cách đọc hoặc từ). */
  const rightAnswerOf = (q) => (q.mode === 'meaning' || q.mode === 'listenMeaning' ? vocab.byId[q.id].meaning : q.mode === 'type' ? vocab.byId[q.id].reading : q.answer);

  const isCorrect = (q) => {
    if (q.mode === 'type') return checkTypeAnswer(vocab.byId[q.id], q.picked || '');
    return q.picked === rightAnswerOf(q);
  };

  /* ---------- màn hình chọn đề ---------- */

  function showSetup() {
    quiz = null;
    byId('q-run').hidden = true;
    byId('q-setup').hidden = false;
    render();
  }

  /** Hẹn kiểm tra cả bài `lesson`: lần mở trang Kiểm tra tiếp theo sẽ tự bắt đầu. */
  function queueLesson(lesson) {
    queuedLesson = lesson || null;
  }

  // Hai loại kiểm tra giữ trạng thái riêng: đang dở loại nào thì cất loại đó lại, không lẫn sang loại kia.
  let savedLesson = null;
  let savedPractice = null;

  function stashCurrent() {
    if (!quiz) return;
    if (quiz.lesson) savedLesson = quiz.finished ? null : quiz;
    else savedPractice = quiz.finished ? null : quiz;
    quiz = null;
  }

  /** Hiện lại bài kiểm tra đang dở (câu đã trả lời thì sang câu tiếp). */
  function resume(q) {
    quiz = q;
    byId('q-setup').hidden = true;
    byId('q-run').hidden = false;
    if (quiz.finished) return true;
    if (quiz.questions[quiz.index].picked !== null) {
      if (quiz.index + 1 >= quiz.questions.length) { finish(); return true; }
      quiz.index += 1;
    }
    renderQuestion();
    return true;
  }

  /**
   * "Kiểm tra bài này": độc lập với Kiểm tra ở Luyện thêm. Mọi từ của bài, chỉ 2 dạng 4 đáp án
   * (Chọn nghĩa, Nghe chọn nghĩa), mỗi câu chọn dạng ngẫu nhiên. Không tự đưa từ vào lịch ôn.
   */
  function startLesson(lesson, ids = null) {
    if (!lesson || !vocab.byLesson[lesson]) return false;
    const list = ids || vocab.wordsOf([lesson]).map((w) => w.id);
    if (!list.length) return false;
    startLessonIds(lesson, shuffle(list.slice()));
    return true;
  }

  function startLessonIds(lesson, ids) {
    const questions = ids.map((id) => {
      const q = makeQuestion(vocab.byId[id]);
      return { ...q, mode: Math.random() < 0.5 ? 'meaning' : 'listenMeaning' };
    });
    quiz = { questions, index: 0, correct: 0, lesson };
    byId('q-setup').hidden = true;
    byId('q-run').hidden = false;
    renderQuestion();
  }

  /**
   * Vẽ trang Kiểm tra. `param` lấy từ địa chỉ trang: "learn/quiz/26" là Kiểm tra bài 26, "learn/quiz" là Kiểm tra ở Luyện thêm.
   * Trang có vẽ lại giữa chừng (đồng bộ, cập nhật tiến độ…) thì vẫn giữ đúng loại đang làm.
   */
  function render(param) {
    const fromRoute = Number(param) > 0 ? Number(param) : null;
    const clicked = queuedLesson; // bấm nút "Kiểm tra bài này" (khác với trang tự vẽ lại)
    queuedLesson = null;
    const l = clicked || fromRoute;
    if (l) {
      if (quiz && quiz.lesson === l && (!quiz.finished || !clicked)) return;
      stashCurrent();
      if (savedLesson && savedLesson.lesson === l) { const q = savedLesson; savedLesson = null; resume(q); return; }
      // Đã xong kiểm tra bài này rồi mở lại: làm bài mới.
      if (startLesson(l)) return;
    }
    // Mở Kiểm tra ở Luyện thêm: không bao giờ hiện "Kiểm tra bài này", lấy lại bài luyện thêm đang dở nếu có.
    if (quiz && quiz.lesson) {
      stashCurrent();
      if (savedPractice) { const q = savedPractice; savedPractice = null; resume(q); return; }
      byId('q-run').hidden = true;
      byId('q-setup').hidden = false;
    }
    if (quiz) return;
    const lessons = activeLessons();
    byId('q-chips').hidden = isZh;
    const tabs = document.querySelector('#q-setup [role="tablist"]');
    if (tabs) tabs.hidden = isZh;
    if (!isZh) byId('q-chips').innerHTML = lessonChips(lessons, 'known');
    byId('q-n').value = String(progress.config.quizSize);
    byId('q-mix').innerHTML = mixEditorHtml();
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
    if (!pool.length) {
      msg.textContent = 'Các bài đã chọn chưa có từ nào đã học. Chọn "Mọi từ trong bài" hoặc học trước.';
      return;
    }
    msg.textContent = '';
    start(shuffle(pool.map((w) => w.id)).slice(0, cfg.quizSize));
  }

  /** Tạo một câu hỏi dạng `mode` cho từ `id`. */
  function makeByMode(id, mode) {
    const w = vocab.byId[id];
    if (mode === 'type') return { id, mode, picked: null };
    if (mode === 'sentence') {
      const q = makeSentenceQuestion(w);
      if (q) return { ...q, mode };
      mode = 'meaning';
    }
    if (mode === 'listen') return { ...makeReverseQuestion(w), mode };
    return { ...makeQuestion(w), mode: 'meaning' };
  }

  function start(ids) {
    const modes = planTypes(ids.map((id) => vocab.byId[id]));
    quiz = { questions: ids.map((id, i) => makeByMode(id, modes[i])), index: 0, correct: 0 };
    byId('q-setup').hidden = true;
    byId('q-run').hidden = false;
    renderQuestion();
  }

  /** Kiểm tra ngay một nhóm từ (ví dụ các từ vừa học xong), kiểu chọn nghĩa. */
  function startWith(ids) {
    if (!ids.length) return;
    start(shuffle(ids.slice()));
    Minna.router.go('quiz');
  }

  /* ---------- làm bài ---------- */

  const PROMPT = { meaning: 'Chọn nghĩa đúng', listen: 'Nghe rồi chọn từ đúng', sentence: 'Chọn từ điền vào chỗ trống', listenMeaning: 'Nghe rồi chọn nghĩa đúng' };
  const isListen = (mode) => mode === 'listen' || mode === 'listenMeaning';

  function renderQuestion() {
    const q = quiz.questions[quiz.index];
    if (q.mode === 'type') return renderTyping(q);
    const word = vocab.byId[q.id];
    const total = quiz.questions.length;
    const body = isListen(q.mode)
      ? `<button type="button" class="btn btn-circle btn-primary w-20 h-20 text-3xl" data-action="say" aria-label="Nghe lại">🔊</button>
         <div class="text-sm opacity-70 mt-2">Bấm để nghe lại (phím A)</div>`
      : q.mode === 'sentence'
        ? blankHtml(q.blank, false)
        : `<div class="big jp">${esc(word.kanji || word.reading)}</div>${word.kanji ? `<div class="kana jp">${esc(word.reading)}</div>` : ''}`;
    const isWordOpt = q.mode !== 'meaning' && q.mode !== 'listenMeaning';
    byId('q-run').innerHTML = `
      <div class="flex justify-between text-sm opacity-80 mb-2"><span>Câu ${quiz.index + 1}/${total}</span><span data-role="score">Đúng ${quiz.correct}</span></div>
      <progress class="progress progress-primary w-full mb-4" value="${quiz.index}" max="${total}"></progress>
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center py-10" data-role="qbody">
          ${body}
          <span class="badge badge-ghost mt-3">${quiz.lesson ? 'Kiểm tra ' : ''}${esc(vocab.label(word.lesson))} · ${PROMPT[q.mode]}</span>
        </div>
      </div>
      <div class="qopts">
        ${q.options.map((opt, i) => `<button class="btn btn-outline" data-option="${i}"><kbd class="kbd kbd-sm">${i + 1}</kbd><span class="${isWordOpt ? 'jp text-lg' : ''}">${esc(opt)}</span></button>`).join('')}
      </div>
      <div data-role="feedback" class="mt-3"></div>
      <div class="grid grid-cols-2 gap-2 mt-4">
        <button class="btn btn-ghost" data-action="quit">Dừng kiểm tra</button>
        <button class="btn btn-primary" data-action="next" hidden>Câu tiếp (Enter) →</button>
      </div>`;
    if (isListen(q.mode)) speak(word);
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
    recordAnswer(q, correct);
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

  /**
   * Ghi kết quả một câu. Từ đã có trong lịch ôn thì cập nhật lịch như cũ; từ chưa có thì không tự thêm
   * (màn kết quả có nút thêm từ sai vào Ôn tập). Kiểm tra bài này không đụng tới lịch ôn.
   */
  function recordAnswer(q, correct) {
    if (!correct && !isZh && progress.recordMistake) progress.recordMistake(q.id, q.mode === 'meaning' || q.mode === 'listenMeaning' ? 'meaning' : q.mode === 'type' ? 'read' : 'char');
    if (quiz.lesson) return;
    progress.recordQuizAnswer(q.id, correct, { add: false });
  }

  /** Xong "Kiểm tra bài này": bỏ cờ chờ kiểm tra của bài. */
  function finishLesson(finished) {
    if (!finished.lesson) return;
    const ready = { ...(progress.config.quizReady || {}) };
    if (ready[finished.lesson]) {
      delete ready[finished.lesson];
      progress.updateConfig({ quizReady: ready });
    }
  }

  /** Nút thêm một từ sai vào Ôn tập (hoặc báo đã có). */
  function addReviewBtn(id) {
    return progress.cardOf(id)
      ? '<span class="text-xs text-success whitespace-nowrap">✓ Có trong Ôn tập</span>'
      : `<button type="button" class="btn btn-xs btn-outline btn-primary whitespace-nowrap" data-add-review="${esc(id)}">+ Ôn tập</button>`;
  }

  function pick(optionIndex) {
    const q = quiz.questions[quiz.index];
    if (q.picked !== null) return;
    q.picked = q.options[optionIndex];
    const correct = isCorrect(q);
    if (correct) quiz.correct += 1;
    recordAnswer(q, correct);
    if (isZh) {
      if (!correct && progress.recordMistake) progress.recordMistake(q.id, q.mode === 'meaning' || q.mode === 'listenMeaning' ? 'meaning' : 'char');
      else if (correct && progress.recordCorrect) progress.recordCorrect(q.id);
    }

    const run = byId('q-run');
    const rightAnswer = rightAnswerOf(q);
    const word = vocab.byId[q.id];
    if (q.mode === 'sentence') run.querySelector('[data-role="qbody"]').innerHTML = `${blankHtml(q.blank, true)}<span class="badge badge-ghost mt-3">${esc(vocab.label(word.lesson))} · ${PROMPT[q.mode]}</span>`;
    if (q.mode !== 'meaning') {
      run.querySelector('[data-role="feedback"]').innerHTML = `<div class="alert ${correct ? 'alert-success' : 'alert-error'}"><span><span class="jp font-semibold">${esc(word.kanji || word.reading)}</span>${word.kanji ? ` <span class="jp">（${esc(word.reading)}）</span>` : ''} = ${esc(word.meaning)}</span></div>`;
    }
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
    finishLesson(finished);
    const notInReview = [...new Set(wrongIds)].filter((id) => !progress.cardOf(id));

    const wrongTable = wrong.length ? `
      <div class="card bg-base-100 shadow-md mt-4"><div class="card-body"><h2 class="card-title">Các câu sai</h2>
        <div class="overflow-x-auto"><table class="table"><thead><tr><th>Từ</th><th>Dạng</th><th>Bạn trả lời</th><th>Đáp án đúng</th><th></th></tr></thead><tbody>
        ${wrong.map((q) => {
          const w = vocab.byId[q.id];
          const jp = q.mode === 'meaning' || q.mode === 'listenMeaning' ? '' : 'jp';
          return `<tr><td class="jp">${esc(w.kanji || w.reading)}${w.kanji ? `<br><small>${esc(w.reading)}</small>` : ''}</td>
            <td class="text-xs whitespace-nowrap">${TYPE_LABEL[q.mode]}</td>
            <td class="text-error ${jp}">${esc(q.picked || '(bỏ trống)')}</td>
            <td class="text-success font-semibold ${jp}">${esc(rightAnswerOf(q))}</td>
            <td data-review-cell="${esc(q.id)}">${addReviewBtn(q.id)}</td></tr>`;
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
          ${finished.lesson ? `<p class="font-semibold">Kiểm tra ${esc(vocab.label(finished.lesson))}</p>` : ''}
          <p class="opacity-80">${wrong.length ? `Sai ${wrong.length} từ. Từ nào chưa thuộc thì thêm vào Ôn tập để ôn lại.` : 'Tuyệt vời, không sai câu nào!'}</p>
          ${notInReview.length ? `<button type="button" class="btn btn-primary btn-sm mt-1" data-action="add-all-review">+ Thêm ${notInReview.length} từ sai vào Ôn tập</button>` : ''}
        </div>
      </div>
      ${wrongTable}
      <div class="grid grid-cols-2 gap-2 mt-4">
        ${wrong.length ? '<button class="btn btn-error" data-action="redo">Làm lại các câu sai</button>' : '<span></span>'}
        ${finished.lesson
          ? '<button class="btn btn-primary" data-action="redo-lesson">Làm lại cả bài</button><a class="btn btn-outline col-span-2" href="#learn">← Về trang bài</a>'
          : '<button class="btn btn-primary" data-action="new">Làm bài kiểm tra mới</button>'}
      </div>`;
    quiz = { finished: true, wrongIds, lesson: finished.lesson || null };
  }

  function onKey(e) {
    if (!quiz || quiz.finished) return;
    const q = quiz.questions[quiz.index];
    if (q.mode === 'type') {
      // Lúc đang gõ thì Enter do form xử lý; sau khi trả lời, Enter sang câu tiếp.
      if (e.key === 'Enter' && q.picked !== null) { e.preventDefault(); next(); }
      return;
    }
    if (isSpeakKey(e)) { if (isListen(q.mode) || q.picked !== null) speak(vocab.byId[q.id]); }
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
    const mixBox = byId('q-mix');
    mixBox.addEventListener('input', (e) => onMixInput(e, mixBox));
    mixBox.addEventListener('change', (e) => onMixInput(e, mixBox));
    byId('q-run').addEventListener('submit', (e) => {
      e.preventDefault();
      if (quiz && !quiz.finished) submitTyping();
    });
    byId('q-run').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.addReview) {
        if (!progress.cardOf(btn.dataset.addReview)) progress.toggleReview(btn.dataset.addReview);
        const td = btn.closest('[data-review-cell]');
        if (td) td.innerHTML = addReviewBtn(td.dataset.reviewCell);
        const left = [...new Set(quiz.wrongIds || [])].filter((id) => !progress.cardOf(id)).length;
        const all = byId('q-run').querySelector('[data-action="add-all-review"]');
        if (all) { if (left) all.textContent = `+ Thêm ${left} từ sai vào Ôn tập`; else all.outerHTML = '<p class="text-success font-semibold text-sm mt-1">✓ Đã thêm vào Ôn tập</p>'; }
        if (Minna.views.review && Minna.views.review.updateBadge) Minna.views.review.updateBadge();
        return;
      }
      if (btn.dataset.option !== undefined) return pick(Number(btn.dataset.option));
      const action = btn.dataset.action;
      if (action === 'say') speak(vocab.byId[quiz.questions[quiz.index].id]);
      else if (action === 'next') next();
      else if (action === 'quit') quit();
      else if (action === 'redo') {
        if (quiz.lesson) startLessonIds(quiz.lesson, shuffle([...new Set(quiz.wrongIds)]));
        else start(shuffle(quiz.wrongIds.slice()));
      } else if (action === 'redo-lesson') startLesson(quiz.lesson);
      else if (action === 'add-all-review') {
        for (const id of new Set(quiz.wrongIds)) if (!progress.cardOf(id)) progress.toggleReview(id);
        byId('q-run').querySelectorAll('[data-review-cell]').forEach((td) => { td.innerHTML = addReviewBtn(td.dataset.reviewCell); });
        btn.outerHTML = '<p class="text-success font-semibold text-sm mt-1">✓ Đã thêm vào Ôn tập</p>';
        if (Minna.views.review && Minna.views.review.updateBadge) Minna.views.review.updateBadge();
      }
      else if (action === 'new') showSetup();
    });
  }

  Minna.views.quiz = {
    init, render, onKey, startWith, queueLesson, startLesson, makeQuestion, makeReverseQuestion, makeSentenceQuestion, sentenceBlank, blankHtml,
    checkTypeAnswer, typeable, TYPES, TYPE_LABEL, DEFAULT_MIX, getMix, planTypes, canAsk, mixEditorHtml, onMixInput,
  };
})(window.Minna);
