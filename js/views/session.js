/**
 * Phiên học/ôn: lật thẻ rồi tự chấm Quên / Khó / Nhớ / Rất dễ (FSRS).
 * - daily:  gộp từ đến hạn hôm nay rồi tới từ mới (nút "Bắt đầu hôm nay").
 * - review: các từ đến hạn hôm nay.
 * - learn:  từ mới của các bài đã chọn.
 * - hard:   các từ hay quên nhất (ôn thêm, ngoài lịch).
 * - practice: ôn trước / ôn tự do các từ đã học, KHÔNG đổi lịch ôn (chưa đến hạn vẫn ôn được).
 * Thẻ chấm "Quên" được chèn lại sau 3 thẻ để ôn ngay trong phiên.
 */
(function (Minna) {
  'use strict';

  const { byId, shuffle, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs, learnflow, guidedState, lang } = Minna.core;
  const { flashcard, japaneseFace, answerFace, emptyState, speak, isSpeakKey } = Minna.ui.components;
  const { Grade } = srs;

  const REQUEUE_GAP = 3;
  let session = null;
  let lastFrom = 'today';
  let quizIds = []; // từ mới vừa học xong trong phiên (để kiểm tra ngay)
  /** Trang đã mở phiên học (để quay về đúng chỗ). */
  const origin = () => (session ? session.from : lastFrom) || 'today';
  let kanjiPanel = null;
  /** Từ mà nút loa "Nghe phát âm" (và phím A) sẽ đọc; null = ẩn nút (ví dụ lúc đang kiểm tra, để không lộ đáp án). */
  let sayWord = null;
  function setSay(word) {
    sayWord = word || null;
    const btn = byId('s-say');
    if (btn && btn.parentElement) btn.parentElement.hidden = !sayWord;
  }

  function itemOf(id) {
    if (vocab.byId[id]) return vocab.byId[id];
    if (progress.isKanjiId(id) && window.HANZI_ZH) {
      const ch = id.slice(2);
      const d = window.HANZI_ZH[ch];
      if (d) return { id, isChar: true, kanji: ch, reading: d.py || '', meaning: `${d.hv} · ${d.vi}`, d };
    }
    return null;
  }

  const currentWord = () => (session && session.queue.length ? itemOf(session.queue[0]) : null);

  const TITLES = { daily: 'Học hôm nay', review: 'Ôn tập hôm nay', learn: 'Học từ mới', hard: 'Ôn từ hay quên', practice: 'Ôn thêm (không đổi lịch)' };

  /** Từ mới của các bài đã chọn. `onlyQuota`: chỉ lấy đủ chỉ tiêu còn lại hôm nay. */
  function newWords(onlyQuota) {
    const limit = onlyQuota ? progress.newLeftToday() : (progress.newLeftToday() || progress.config.newPerDay);
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    const lessons = (isZh && learnflow) ? [learnflow.currentLesson()].filter(Boolean) : progress.config.learnLessons;
    return vocab.wordsOf(lessons)
      .filter((w) => progress.statusOf(w.id) === progress.Status.NEW)
      .slice(0, limit)
      .map((w) => w.id);
  }

  function buildQueue(kind, ids) {
    if (kind === 'review') return shuffle(progress.dueIds());
    if (kind === 'daily') return [...shuffle(progress.dueIds()), ...newWords(true)];
    if (kind === 'hard' || kind === 'practice') return shuffle(ids.slice());
    return newWords(false);
  }

  /** Số thẻ của phiên "Bắt đầu hôm nay" nếu bấm bây giờ. */
  function dailyCount() {
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    if (isZh && learnflow) {
      const plan = learnflow.todayPlan();
      return plan.due + plan.newCount;
    }
    return progress.dueIds().length + newWords(true).length;
  }

  function start(kind, ids = [], opts = {}) {
    if (kind === 'guided') return startGuided(ids && typeof ids === 'object' ? ids : {});
    if (kind === 'hardcheck' && Minna.views.hardcheck) {
      if (!Minna.views.hardcheck.start(ids)) return;
      session = { kind: 'hardcheck', from: 'today' };
      Minna.router.go('session');
      return;
    }
    const queue = buildQueue(kind, ids);
    if (!queue.length) return;
    const newIds = new Set(queue.filter((id) => !progress.cardOf(id)));
    const from = Minna.router.current === 'session' ? (session && session.from) || 'today' : Minna.router.current;
    session = { kind, from, queue, newIds, learned: [], total: queue.length, done: 0, failed: new Set(), flipped: false, thenGuided: Boolean(opts && opts.thenGuided) };
    Minna.router.go('session');
  }

  function startGuided({ lesson = learnflow.currentLesson(), ignoreQuota = false } = {}) {
    if (!lesson || !learnflow) return;
    const chunkSize = progress.config.zhChunk || 5;
    const chunk = learnflow.nextChunk(chunkSize, { lesson, ignoreQuota });
    if (!chunk.length) return;
    const avail = ignoreQuota
      ? learnflow.lessonProgress(lesson).remaining
      : Math.min(learnflow.lessonProgress(lesson).remaining, progress.newLeftToday());
    const totalChunks = Math.max(1, Math.ceil(avail / chunkSize));
    session = {
      kind: 'guided',
      from: 'learn',
      guided: {
        lesson,
        ignoreQuota: Boolean(ignoreQuota),
        chunk,
        chunkNum: 1,
        totalChunks,
        step: 'intro',
        idx: 0,
        chars: [],
        charIdx: 0,
        quizQueue: [],
        misses: {},
        answered: null,
        totalWords: 0,
        totalNewChars: 0,
        totalWrong: 0,
      },
    };
    if (guidedState) guidedState.save(session.guided);
    Minna.router.go('session');
  }

  function restore() {
    if (session) return true;
    if (!lang || lang.getCode() !== 'zh' || !guidedState) return false;
    const saved = guidedState.load();
    if (!saved) return false;
    session = { kind: 'guided', from: 'learn', guided: saved };
    return true;
  }

  function isActive() {
    return !!session || restore();
  }

  function renderGuidedSteps(g) {
    const hasWrite = progress.config.zhWriteStep !== false && g.chars.length > 0;
    const steps = [
      { key: 'intro', label: 'Làm quen' },
      ...(hasWrite ? [{ key: 'write', label: 'Viết' }] : []),
      { key: 'quiz', label: 'Kiểm tra' },
    ];
    const curIdx = steps.findIndex((s) => s.key === g.step);
    return `<ul class="steps steps-horizontal w-full mb-4 text-xs">${steps.map((s, i) => `<li class="step ${i <= curIdx ? 'step-primary' : ''}">${s.label}</li>`).join('')}</ul>`;
  }

  function enterGuidedWriteOrQuiz(g) {
    const seen = new Set();
    const chars = [];
    for (const w of g.chunk) {
      for (const ch of learnflow.newCharsOf(w)) {
        if (!seen.has(ch)) { seen.add(ch); chars.push(ch); }
      }
    }
    g.chars = chars;
    const hw = Minna.ui.hanziWriter;
    if (progress.config.zhWriteStep !== false && chars.length && hw && chars.some((c) => hw.hasData(c))) {
      g.chars = chars.filter((c) => hw.hasData(c));
      g.step = 'write';
      g.charIdx = 0;
      if (guidedState) guidedState.save(g);
      renderGuided();
      return;
    }
    startGuidedQuiz(g);
  }

  function startGuidedQuiz(g) {
    const qv = Minna.views.quiz;
    const mode = progress.config.zhQuizMode || 'mix';
    g.quizQueue = g.chunk.map((w, i) => {
      let qType = 'choice';
      if (mode === 'mix') qType = ['choice', 'reverse', 'type'][i % 3];
      else if (mode === 'choice') qType = i % 2 === 0 ? 'choice' : 'reverse';
      else if (mode === 'type') qType = 'type';
      if (qType === 'type' && !qv.typeable(w)) qType = 'choice';
      const data = qType === 'choice' ? qv.makeQuestion(w) : qType === 'reverse' ? qv.makeReverseQuestion(w) : null;
      return { word: w, qType, data };
    });
    g.step = 'quiz';
    g.answered = null;
    if (guidedState) guidedState.save(g);
    renderGuided();
  }

  function completeGuidedChunk(g) {
    const wasRemaining = learnflow.lessonProgress(g.lesson).remaining > 0;
    for (const w of g.chunk) {
      const m = g.misses[w.id] || 0;
      progress.grade(w.id, learnflow.firstGrade({ firstTry: m === 0, missesBeforeCorrect: m }));
      const added = learnflow.addCharCards(w);
      g.totalWords += 1;
      g.totalNewChars += added.length;
    }
    progress.flush();
    if (wasRemaining && learnflow.lessonProgress(g.lesson).remaining === 0 && progress.markLessonDone) {
      progress.markLessonDone();
    }
    Minna.views.review.updateBadge();

    const next = learnflow.nextChunk(progress.config.zhChunk || 5, { lesson: g.lesson, ignoreQuota: g.ignoreQuota });
    if (next.length) {
      g.nextChunk = next;
      finishGuided(g, { hasMore: true });
      return;
    }
    learnflow.advanceIfDone();
    finishGuided(g, { hasMore: false });
  }

  function finishGuided(g, { hasMore = false } = {}) {
    lastFrom = 'learn';
    if (!hasMore) {
      session = null;
      if (guidedState) guidedState.clear();
    } else if (guidedState) {
      guidedState.save(g);
    }
    byId('s-title').textContent = hasMore ? `Xong nhóm ${g.chunkNum}` : 'Hoàn thành!';
    byId('s-count').textContent = '';
    const lv = Math.floor(g.lesson / 1000);
    const num = g.lesson % 1000;
    const { grammar } = Minna.core;
    const hasGrammar = Boolean(grammar && grammar.byGroup && grammar.byGroup[`hsk${lv}-${num}`]);
    byId('s-stage').innerHTML = emptyState(`
      <div class="text-4xl mb-2">🎉</div>
      <h2 class="card-title text-2xl">${hasMore ? `Xong nhóm ${g.chunkNum}/${g.totalChunks}!` : 'Đã hoàn thành!'}</h2>
      <p class="opacity-80">Đã học <b>${g.totalWords}</b> từ mới${g.totalNewChars > 0 ? ` · thêm <b>${g.totalNewChars}</b> chữ Hán vào hàng ôn` : ''} · ${g.totalWrong} lượt trả lời sai.</p>
      <div class="flex flex-wrap justify-center gap-2 mt-3">
        ${hasMore ? `<button class="btn btn-primary" data-gfin="next-chunk">Học tiếp nhóm sau (${g.nextChunk.length} từ)</button>` : ''}
        <button class="btn ${hasMore ? 'btn-outline' : 'btn-primary'}" data-gfin="learn">Về trang Học</button>
        ${hasGrammar ? `<button class="btn btn-outline" data-gfin="grammar" data-lesson="${g.lesson}">Ngữ pháp bài này</button>` : ''}
        <button class="btn btn-outline" data-gfin="cards" data-lesson="${g.lesson}">Lật thẻ bài này</button>
      </div>`);
    byId('s-btns').innerHTML = '';
    kanjiPanel.show(null);
    byId('s-kp').hidden = true;
    setSay(null);
  }

  function renderGuided() {
    const g = session.guided;
    byId('s-title').textContent = vocab.title(g.lesson);
    byId('s-count').textContent = `Nhóm ${g.chunkNum}/${g.totalChunks}`;
    const stepsHtml = renderGuidedSteps(g);

    if (g.step === 'intro') {
      const w = g.chunk[g.idx];
      const wordHtml = Minna.ui.components.clickableHanzi ? Minna.ui.components.clickableHanzi(w) : esc(w.kanji || w.reading);
      byId('s-stage').innerHTML = `<div class="guided-stage">${stepsHtml}
        <div class="card bg-base-100 shadow-md guided-card">
          <div class="card-body text-center">
            <span class="badge badge-ghost">Làm quen · ${g.idx + 1}/${g.chunk.length}</span>
            <div class="jp guided-word">${wordHtml}</div>
            <div class="guided-pinyin">${esc(w.reading)}</div>
            <div class="guided-meaning">${esc(w.meaning)}</div>
            <button type="button" class="btn btn-sm btn-outline mt-1" data-g="say">🔊 Nghe</button>
          </div>
        </div></div>`;
      byId('s-btns').innerHTML = `<button type="button" class="btn btn-primary btn-block btn-lg mt-3" data-g="next-intro">${g.idx + 1 < g.chunk.length ? 'Tiếp →' : 'Sang bước tiếp →'}</button>`;
      kanjiPanel.show(w);
      byId('s-kp').hidden = false;
      setSay(w);
      return;
    }

    if (g.step === 'write') {
      const ch = g.chars[g.charIdx];
      const d = (window.HANZI_ZH && window.HANZI_ZH[ch]) || {};
      byId('s-stage').innerHTML = `<div class="guided-stage">${stepsHtml}
        <div class="card bg-base-100 shadow-md guided-card">
          <div class="card-body text-center">
            <span class="badge badge-ghost">Viết chữ mới · ${g.charIdx + 1}/${g.chars.length}</span>
            <div class="text-lg font-bold">${esc(ch)} <span class="text-primary">${esc(d.py || '')}</span> · ${esc(d.hv || '')}</div>
            <div class="text-sm opacity-75">${esc(d.vi || '')}</div>
            <div class="hw-quiz-box" id="g-hw-box"></div>
            <div class="text-sm" id="g-hw-msg">Viết từng nét vào ô trên (sai 3 lần sẽ gợi ý).</div>
          </div>
        </div></div>`;
      byId('s-btns').innerHTML = '<button type="button" class="btn btn-ghost btn-block mt-3" data-g="skip-write">Bỏ qua bước viết →</button>';
      kanjiPanel.show(null);
      byId('s-kp').hidden = true;
      setSay(null);
      const hw = Minna.ui.hanziWriter;
      const writer = hw && hw.create(byId('g-hw-box'), ch, 200);
      if (writer) {
        hw.startQuiz(writer, ch, (res) => {
          if (Minna.core.progress.recordWriting) Minna.core.progress.recordWriting(ch, res.correct, res.total);
          const msg = byId('g-hw-msg');
          if (msg) msg.innerHTML = `<span class="text-success font-semibold">Xong! Đúng ${res.correct}/${res.total} nét</span>`;
          byId('s-btns').innerHTML = '<button type="button" class="btn btn-primary btn-block btn-lg mt-3" data-g="next-write">Tiếp →</button>';
        });
      }
      return;
    }

    // step === 'quiz'
    if (!g.quizQueue.length) return completeGuidedChunk(g);
    const q = g.quizQueue[0];
    const w = q.word;
    const ans = g.answered;
    const promptHtml = q.qType === 'choice'
      ? `<div class="jp guided-word">${esc(w.kanji || w.reading)}</div>${w.kanji ? `<div class="guided-pinyin">${esc(w.reading)}</div>` : ''}<span class="badge badge-ghost">Chọn nghĩa đúng</span>`
      : q.qType === 'reverse'
        ? `<div class="guided-meaning font-bold">${esc(w.meaning)}</div><span class="badge badge-ghost">Chọn từ tiếng Trung đúng</span>`
        : `<div class="jp guided-word">${esc(w.kanji)}</div><div class="guided-meaning">${esc(w.meaning)}</div><span class="badge badge-ghost">Gõ pinyin</span>`;

    let bodyHtml = '';
    if (q.qType === 'type') {
      bodyHtml = `
        <form class="mt-4 flex gap-2" data-g="type-form" autocomplete="off">
          <input class="input input-lg w-full" id="g-type-in" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Gõ pinyin, ví dụ: nihao" ${ans ? 'disabled' : ''}>
          <button class="btn btn-lg btn-primary" type="submit" ${ans ? 'disabled' : ''}>Trả lời</button>
        </form>`;
    } else {
      const rightOpt = q.qType === 'choice' ? w.meaning : q.data.answer;
      bodyHtml = `<div class="qopts mt-4">${q.data.options.map((opt, i) => {
        let cls = 'btn-outline';
        if (ans) {
          if (opt === rightOpt) cls = 'btn-success';
          else if (opt === ans.picked) cls = 'btn-error';
        }
        return `<button type="button" class="btn ${cls}" data-gopt="${i}" ${ans ? 'disabled' : ''}><kbd class="kbd kbd-sm">${i + 1}</kbd><span class="${q.qType === 'reverse' ? 'jp text-lg' : ''}">${esc(opt)}</span></button>`;
      }).join('')}</div>`;
    }

    const fbHtml = ans ? `<div class="alert ${ans.ok ? 'alert-success' : 'alert-error'} mt-3"><span>${ans.ok ? 'Chính xác!' : `Chưa đúng. Đáp án: ${esc(q.qType === 'choice' ? w.meaning : `${w.kanji} (${w.reading})`)}`}</span></div>` : '';

    byId('s-stage').innerHTML = `<div class="guided-stage">${stepsHtml}
      <div class="card bg-base-100 shadow-md guided-card">
        <div class="card-body text-center">${promptHtml}</div>
      </div>
      ${bodyHtml}
      ${fbHtml}</div>`;
    byId('s-btns').innerHTML = ans ? '<button type="button" class="btn btn-primary btn-block btn-lg mt-3" data-g="next-quiz">Tiếp (Enter) →</button>' : '';
    kanjiPanel.show(null);
    byId('s-kp').hidden = true; // ẩn ô kanji để không còn nội dung học cũ dưới câu hỏi
    // Chỉ cho nghe từ đang hỏi sau khi đã trả lời, để loa không đọc từ khác hay lộ đáp án.
    setSay(ans ? w : null);
    if (q.qType === 'type' && !ans) {
      const inp = byId('g-type-in');
      if (inp) inp.focus();
    }
  }

  function render() {
    if (session && session.kind === 'hardcheck' && Minna.views.hardcheck) return Minna.views.hardcheck.render();
    if (session && session.kind === 'guided') return renderGuided();
    const word = currentWord();
    if (!word) return finish();

    byId('s-title').textContent = TITLES[session.kind] || 'Học';
    byId('s-count').textContent = `Còn ${session.queue.length} thẻ · xong ${session.done}/${session.total}`;
    const front = word.isChar
      ? `<div class="big jp">${esc(word.kanji)}</div>`
      : japaneseFace(word);
    const back = word.isChar
      ? `<div class="kana jp top">${esc(word.kanji)}</div><div class="big jp sm">${esc(word.d.py || '')}</div><div class="vi">${esc(word.d.hv)} · ${esc(word.d.vi)}</div>${word.d.s ? `<div class="text-xs opacity-75 mt-2">${esc(word.d.s)}</div>` : ''}`
      : answerFace(word);
    const tag = word.isChar
      ? 'Chữ Hán'
      : (session.newIds.has(word.id) ? `${vocab.label(word.lesson)} · từ mới` : vocab.label(word.lesson));
    byId('s-stage').innerHTML = flashcard({
      id: 's-card',
      front,
      back,
      tag,
      hint: 'Nhớ nghĩa rồi bấm để lật',
      flipped: session.flipped,
    });
    byId('s-card').addEventListener('click', flip);
    renderButtons();
    kanjiPanel.show(word);
    byId('s-kp').hidden = false;
    setSay(word);
  }

  function renderButtons() {
    const box = byId('s-btns');
    if (!session.flipped) {
      box.innerHTML = '<button class="btn btn-primary btn-block btn-lg" data-action="flip">Lật thẻ (Space)</button>';
      return;
    }
    const id = session.queue[0];
    const card = progress.cardOf(id);
    box.innerHTML = Minna.ui.components.gradeButtons(card, { failed: session.failed.has(id) });
  }

  function flip() {
    if (!session) return;
    session.flipped = !session.flipped;
    byId('s-card').classList.toggle('flip', session.flipped);
    renderButtons();
  }

  function answer(gradeValue) {
    if (!session || !session.flipped) return;
    const id = session.queue.shift();
    const failedBefore = session.failed.has(id);
    const isNew = session.newIds.has(id);
    const practice = session.kind === 'practice';

    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    if (gradeValue === Grade.AGAIN) {
      // Từ đã học: chỉ hạ lịch ôn ở lần quên đầu tiên. Từ mới: chưa tạo thẻ cho đến khi nhớ.
      if (!practice && !isNew && !failedBefore) progress.grade(id, Grade.AGAIN);
      if (isZh && !isNew && !failedBefore && progress.recordMistake) progress.recordMistake(id, 'forgot');
      session.failed.add(id);
      session.queue.splice(Math.min(session.queue.length, REQUEUE_GAP), 0, id);
    } else {
      if (isNew && !session.learned.includes(id)) session.learned.push(id);
      if (practice) { /* ôn thêm: không đổi lịch */ }
      else if (isNew) progress.grade(id, failedBefore ? Grade.HARD : gradeValue);
      else if (!failedBefore) progress.grade(id, gradeValue);
      if (isZh && !isNew && !failedBefore && progress.recordCorrect) progress.recordCorrect(id);
      session.done += 1;
    }
    session.flipped = false;
    Minna.views.review.updateBadge();
    render();
  }

  function finish() {
    const finished = session;
    session = null;
    if (finished) lastFrom = finished.from;
    const back = lastFrom === 'review' ? 'Ôn tập' : lastFrom === 'learn' ? 'Học & kiểm tra' : 'Hôm nay';
    quizIds = finished ? finished.learned.slice() : [];
    const title = finished ? (finished.kind === 'learn' ? 'Đã học xong!' : 'Đã ôn xong!') : 'Không có phiên học nào';
    const detail = !finished ? ''
      : finished.kind === 'practice'
        ? `Bạn vừa ôn thêm ${finished.done} thẻ. Lịch ôn không thay đổi.`
        : `Bạn vừa hoàn thành ${finished.done} thẻ. Các từ sẽ quay lại đúng ngày cần ôn.`;
    const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
    const plan = (finished && finished.thenGuided && isZh && learnflow) ? learnflow.todayPlan() : null;
    const nextGuidedBtn = (plan && plan.newCount > 0 && plan.lesson)
      ? `<button class="btn btn-primary" data-action="continue-guided" data-lesson="${plan.lesson}">Học tiếp ${esc(vocab.title(plan.lesson))} (${plan.newCount} từ mới)</button>`
      : '';
    const hasPrimary = Boolean(quizIds.length || nextGuidedBtn);
    byId('s-stage').innerHTML = emptyState(`
      <h2 class="card-title text-2xl">${esc(title)}</h2><p class="opacity-80">${esc(detail)}</p>
      <div class="flex flex-wrap justify-center gap-2 mt-2">
        ${nextGuidedBtn}
        ${quizIds.length ? `<button class="btn btn-primary" data-action="quiz">Kiểm tra ngay ${quizIds.length} từ vừa học</button>` : ''}
        <button class="btn ${hasPrimary ? 'btn-outline' : 'btn-primary'}" data-action="home">Về trang ${back}</button>
      </div>`);
    byId('s-btns').innerHTML = '';
    byId('s-count').textContent = '';
    kanjiPanel.show(null);
    byId('s-kp').hidden = true;
    setSay(null);
  }

  function onKey(e, onButton) {
    if (!session) return;
    if (session.kind === 'hardcheck' && Minna.views.hardcheck) {
      Minna.views.hardcheck.onKey(e);
      return;
    }
    if (session.kind === 'guided') {
      const g = session.guided;
      if (g.step === 'intro') {
        if (isSpeakKey(e)) { if (sayWord) speak(sayWord); }
        else if (e.key === ' ' || e.key === 'ArrowRight' || (e.key === 'Enter' && !onButton)) {
          e.preventDefault();
          advanceGuidedIntro();
        }
      } else if (g.step === 'quiz') {
        const q = g.quizQueue[0];
        if (!q) return;
        if (isSpeakKey(e)) { if (sayWord) speak(sayWord); }
        else if (g.answered && e.key === 'Enter') { e.preventDefault(); advanceGuidedQuiz(); }
        else if (!g.answered && q.qType !== 'type' && ['1', '2', '3', '4'].includes(e.key)) {
          answerGuidedQuiz(q.data.options[Number(e.key) - 1]);
        }
      }
      return;
    }
    if (isSpeakKey(e)) {
      if (sayWord) speak(sayWord);
    } else if (e.key === ' ' || (e.key === 'Enter' && !onButton)) {
      e.preventDefault();
      flip();
    } else if (session.flipped && ['1', '2', '3', '4'].includes(e.key)) {
      answer(Number(e.key) - 1);
    }
  }

  function advanceGuidedIntro() {
    const g = session.guided;
    if (g.idx + 1 < g.chunk.length) {
      g.idx += 1;
      if (guidedState) guidedState.save(g);
      renderGuided();
    } else {
      enterGuidedWriteOrQuiz(g);
    }
  }

  function answerGuidedQuiz(picked) {
    const g = session.guided;
    const q = g.quizQueue[0];
    if (!q || g.answered) return;
    const w = q.word;
    const ok = q.qType === 'choice'
      ? picked === w.meaning
      : q.qType === 'reverse'
        ? picked === q.data.answer
        : Minna.views.quiz.checkTypeAnswer(w, picked);
    if (!ok) {
      g.misses[w.id] = (g.misses[w.id] || 0) + 1;
      g.totalWrong += 1;
      const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
      if (isZh && g.misses[w.id] === 1 && progress.recordMistake) {
        const kind = q.qType === 'choice'
          ? 'meaning'
          : q.qType === 'reverse'
            ? 'char'
            : (Minna.core.pinyin && Minna.core.pinyin.typeMistakeKind ? Minna.core.pinyin.typeMistakeKind(w, picked) : 'read');
        const extra = q.qType === 'reverse' ? picked : '';
        progress.recordMistake(w.id, kind, extra);
      }
    }
    g.answered = { ok, picked };
    if (guidedState) guidedState.save(g);
    renderGuided();
  }

  function advanceGuidedQuiz() {
    const g = session.guided;
    if (!g.answered) return;
    const q = g.quizQueue.shift();
    if (!g.answered.ok) g.quizQueue.push(q);
    g.answered = null;
    if (guidedState) guidedState.save(g);
    renderGuided();
  }

  function exitSession() {
    const back = origin();
    lastFrom = back;
    if (session && session.kind === 'hardcheck' && Minna.views.hardcheck) Minna.views.hardcheck.clear();
    session = null;
    if (guidedState) guidedState.clear();
    Minna.router.go(back);
  }

  function confirmExit() {
    if (!session) return exitSession();
    let dlg = document.getElementById('s-exit-modal');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 's-exit-modal';
      dlg.className = 'modal';
      dlg.innerHTML = `<div class="modal-box max-w-sm">
        <h3 class="font-bold text-lg">Dừng học?</h3>
        <p class="py-2 opacity-80">Các nhóm đã xong vẫn được lưu.</p>
        <div class="modal-action">
          <form method="dialog"><button class="btn btn-primary">Học tiếp</button></form>
          <button type="button" class="btn btn-outline" id="s-exit-confirm">Dừng</button>
        </div>
      </div>
      <form method="dialog" class="modal-backdrop"><button>close</button></form>`;
      document.body.appendChild(dlg);
      dlg.querySelector('#s-exit-confirm').addEventListener('click', () => {
        if (dlg.close) dlg.close();
        exitSession();
      });
    }
    if (dlg.showModal) dlg.showModal();
  }

  function init() {
    kanjiPanel = new Minna.ui.KanjiPanel(byId('s-kp'));
    byId('s-btns').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (session && session.kind === 'hardcheck' && Minna.views.hardcheck) {
        if (e.target.closest('[data-hc-say]')) Minna.views.hardcheck.onKey({ key: 'a' });
        const hcOpt = e.target.closest('[data-hc-opt]');
        if (hcOpt) Minna.views.hardcheck.answer(Number(hcOpt.dataset.hcOpt));
        else if (e.target.closest('[data-hc-next]')) Minna.views.hardcheck.next();
        return;
      }
      if (session && session.kind === 'guided') {
        const gAct = btn.dataset.g;
        if (gAct === 'next-intro') advanceGuidedIntro();
        else if (gAct === 'skip-write' || gAct === 'next-write') {
          const g = session.guided;
          if (gAct === 'next-write' && g.charIdx + 1 < g.chars.length) {
            g.charIdx += 1;
            if (guidedState) guidedState.save(g);
            renderGuided();
          } else startGuidedQuiz(g);
        } else if (gAct === 'next-quiz') advanceGuidedQuiz();
        return;
      }
      if (btn.dataset.action === 'flip') flip();
      else if (btn.dataset.grade !== undefined) answer(Number(btn.dataset.grade));
    });
    byId('s-stage').addEventListener('submit', (e) => {
      if (session && session.kind === 'guided' && e.target.matches('[data-g="type-form"]')) {
        e.preventDefault();
        const inp = byId('g-type-in');
        answerGuidedQuiz(inp ? inp.value : '');
      }
    });
    byId('s-stage').addEventListener('click', (e) => {
      const gfin = e.target.closest('[data-gfin]');
      if (gfin) {
        const dest = gfin.dataset.gfin;
        if (dest === 'next-chunk' && session && session.kind === 'guided' && session.guided.nextChunk) {
          const g = session.guided;
          g.chunk = g.nextChunk;
          g.nextChunk = null;
          g.chunkNum += 1;
          g.step = 'intro';
          g.idx = 0;
          g.chars = [];
          g.charIdx = 0;
          g.misses = {};
          g.answered = null;
          renderGuided();
          return;
        }
        session = null;
        if (guidedState) guidedState.clear();
        const lessonParam = gfin.dataset.lesson || '';
        if (dest === 'grammar') Minna.router.go('grammar', lessonParam);
        else if (dest === 'cards') Minna.router.go('learn', lessonParam ? `cards/${lessonParam}` : 'cards');
        else Minna.router.go('learn');
        return;
      }
      if (session && session.kind === 'hardcheck' && Minna.views.hardcheck) {
        if (e.target.closest('[data-hc-say]')) Minna.views.hardcheck.onKey({ key: 'a' });
        const hcOpt = e.target.closest('[data-hc-opt]');
        if (hcOpt) Minna.views.hardcheck.answer(Number(hcOpt.dataset.hcOpt));
        else if (e.target.closest('[data-hc-next]')) Minna.views.hardcheck.next();
        return;
      }
      if (session && session.kind === 'guided') {
        const g = session.guided;
        if (e.target.closest('[data-g="say"]')) speak(g.chunk[g.idx]);
        const optBtn = e.target.closest('[data-gopt]');
        if (optBtn) answerGuidedQuiz(g.quizQueue[0].data.options[Number(optBtn.dataset.gopt)]);
        return;
      }
      if (e.target.closest('[data-action="continue-guided"]')) {
        const btn = e.target.closest('[data-action="continue-guided"]');
        startGuided({ lesson: Number(btn.dataset.lesson) || learnflow.currentLesson() });
      }
      else if (e.target.closest('[data-action="home"]')) Minna.router.go(origin());
      else if (e.target.closest('[data-action="quiz"]')) Minna.views.quiz.startWith(quizIds);
    });
    const closeBtn = byId('s-close');
    if (closeBtn) closeBtn.addEventListener('click', confirmExit);
    byId('s-say').addEventListener('click', () => { if (sayWord) speak(sayWord); });
  }

  Minna.views.session = { init, render, start, isActive, restore, onKey, dailyCount, origin };
})(window.Minna);
