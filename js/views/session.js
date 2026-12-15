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

  const { byId, shuffle, escapeHtml: esc, rubyMarked, kanaOf } = Minna.core.utils;
  const { progress, vocab, srs, learnflow, guidedState, lang } = Minna.core;
  const { flashcard, japaneseFace, answerFace, emptyState, speak, speakExample, isSpeakKey, vocabPic } = Minna.ui.components;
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
    // Phiên "Học tiếp" (guided) đã có nút Nghe ngay trong thẻ nên ẩn nút nghe ở dưới cùng.
    const guided = session && session.kind === 'guided';
    if (btn && btn.parentElement) btn.parentElement.hidden = !sayWord || guided;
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

  /** Từ mới của bài đang học. `onlyQuota`: chỉ lấy đủ chỉ tiêu còn lại hôm nay. */
  function newWords(onlyQuota) {
    const limit = onlyQuota ? progress.newLeftToday() : (progress.newLeftToday() || progress.config.newPerDay);
    const lessons = learnflow ? [learnflow.currentLesson()].filter(Boolean) : progress.config.learnLessons;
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
    if (learnflow) {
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

  function startGuided({ lesson = learnflow.currentLesson(), ignoreQuota = false, quizOnly = false, all = false } = {}) {
    if (!lesson || !learnflow) return;
    // Học hết toàn bộ từ mới của bài một lượt (all: học lại cả bài đã xong).
    const chunk = all ? vocab.wordsOf([lesson]) : learnflow.lessonChunk(lesson);
    if (!chunk.length) return;
    const totalChunks = 1;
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
    // Đã làm quen hết từ của bài từ trước: vào thẳng phần kiểm tra.
    if (quizOnly && session && session.kind === 'guided') startGuidedQuiz(session.guided);
  }

  /** Bài đã làm quen hết từ, đang chờ kiểm tra (lưu trong cài đặt để mở lại trang vẫn còn). */
  function markQuizReady(lesson, ready) {
    const cur = { ...(progress.config.quizReady || {}) };
    if (ready) cur[lesson] = Date.now();
    else if (cur[lesson]) delete cur[lesson];
    else return;
    progress.updateConfig({ quizReady: cur });
  }

  /** Rời phiên học, mở trang Kiểm tra và tự bắt đầu kiểm tra các từ của bài. */
  function openLessonQuiz(lesson) {
    session = null;
    if (guidedState) guidedState.clear();
    lastFrom = 'learn';
    if (Minna.views.quiz && Minna.views.quiz.queueLesson) Minna.views.quiz.queueLesson(lesson);
    Minna.router.go('learn', `quiz/${lesson}`);
  }

  /** Học xong phần làm quen (và viết): cho người học chọn quay lại trang bài hoặc làm kiểm tra ngay. */
  /** Ghi từ là đã xem; xem hết từ của bài thì bài tính là học xong (mở Flashcard), không cần kiểm tra. */
  function seeWords(g, words) {
    if (!progress.markSeen) return;
    const before = learnflow.lessonProgress(g.lesson).remaining;
    if (!progress.markSeen(words.map((w) => w && w.id))) return;
    if (before > 0 && learnflow.lessonProgress(g.lesson).remaining === 0 && progress.markLessonDone) progress.markLessonDone();
  }

  function enterGuidedReady(g) {
    seeWords(g, g.chunk);
    g.step = 'ready';
    markQuizReady(g.lesson, true);
    if (guidedState) guidedState.save(g);
    renderGuided();
  }

  function restore() {
    if (session) return true;
    if (!guidedState) return false;
    const saved = guidedState.load();
    if (!saved) return false;
    session = { kind: 'guided', from: 'learn', guided: saved };
    return true;
  }

  function isActive() {
    return !!session || restore();
  }

  const { tonedPinyinHtml } = Minna.ui.components;
  let thisGuidedWriter = null;
  let thisKanjiTrace = null;

  function renderGuidedFrame(g, { left, right, foot, countText }) {
    // Thanh trên chỉ cho biết đã đi được bao xa trong bài.
    let pos = 1;
    let total = 1;
    let posText = '';
    if (g.step === 'intro') { pos = g.idx + 1; total = g.chunk.length; posText = `<b>${pos}</b> / ${total} từ`; }
    else if (g.step === 'write') { pos = g.charIdx + 1; total = Math.max(1, g.chars.length); posText = `Tập viết · <b>${pos}</b> / ${total} chữ`; }
    else if (g.step === 'quiz') { total = g.chunk.length; pos = Math.min(total, total - g.quizQueue.length + 1); posText = `<b>${pos}</b> / ${total} câu`; }
    else { posText = `${g.chunk.length} từ`; }
    const frac = pos / Math.max(1, total);
    const pct = Math.round(frac * 100);
    const level = g.step === 'ready' || g.step === 'done'
      ? 'Xong bài 🎉'
      : pos >= total ? 'Từ cuối cùng'
        : frac >= 0.8 ? 'Gần hết bài'
          : frac >= 0.45 ? 'Được nửa bài'
            : frac >= 0.15 ? 'Đang vào nhịp' : 'Mới bắt đầu';

    byId('s-title').textContent = vocab.title(g.lesson);
    byId('s-count').textContent = countText || `${g.chunk.length} từ`;
    // Tiến độ đã hiện trong thanh của màn học, không cần huy hiệu đếm ở trên nữa.
    byId('s-count').hidden = true;
    byId('s-stage').innerHTML = `
      <div class="gs-wrap">
        <div class="gs-head">
          <div class="gs-head-row">
            <span class="gs-level">${level}</span>
            <span class="gs-pos">${posText}</span>
          </div>
          <div class="gs-track" role="progressbar" aria-label="${esc(level)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${pos}"><i style="width:${pct}%"></i></div>
        </div>
        ${g.step === 'intro'
          ? `<div class="gs-cols gs-intro">
          <div class="min-w-0 gs-left">${left}</div>
          <div class="gs-foot">${foot}</div>
          <div class="min-w-0 gs-right">${right}</div>
        </div>`
          : `<div class="gs-cols">
          <div class="min-w-0">${left}</div>
          <div class="min-w-0">${right}</div>
        </div>
        <div class="gs-foot">${foot}</div>`}
      </div>`;
    byId('s-btns').innerHTML = '';
    kanjiPanel.show(null);
    byId('s-kp').hidden = true;
  }

  function enterGuidedWriteOrQuiz(g) {
    const isZh = lang && lang.getCode() === 'zh';
    const seen = new Set();
    const chars = [];
    if (isZh) {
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
      enterGuidedReady(g);
      return;
    }

    const kt = Minna.ui.kanjiTrace;
    for (const w of g.chunk) {
      for (const ch of [...(w.kanji || '')]) {
        if (!seen.has(ch) && kt && kt.hasData(ch)) { seen.add(ch); chars.push(ch); }
      }
    }
    g.chars = chars;
    if (progress.config.zhWriteStep !== false && chars.length) {
      g.step = 'write';
      g.charIdx = 0;
      if (guidedState) guidedState.save(g);
      renderGuided();
      return;
    }
    enterGuidedReady(g);
  }

  function startGuidedQuiz(g) {
    const qv = Minna.views.quiz;
    const isZhLang = lang && lang.getCode() === 'zh';
    if (!isZhLang && qv.planTypes) {
      // Tiếng Nhật: trộn 4 dạng câu hỏi theo tỉ lệ % đã đặt.
      const MAP = { meaning: 'choice', listen: 'listen', type: 'type', sentence: 'sentence' };
      const plan = qv.planTypes(g.chunk);
      g.quizQueue = g.chunk.map((w, i) => {
        const qType = MAP[plan[i]] || 'choice';
        const data = qType === 'choice' ? qv.makeQuestion(w)
          : qType === 'listen' ? qv.makeReverseQuestion(w)
            : qType === 'sentence' ? qv.makeSentenceQuestion(w)
              : null;
        if (qType === 'sentence' && !data) return { word: w, qType: 'choice', data: qv.makeQuestion(w) };
        return { word: w, qType, data };
      });
      g.step = 'quiz';
      g.answered = null;
      if (guidedState) guidedState.save(g);
      renderGuided();
      return;
    }
    const mode = progress.config.zhQuizMode || 'choice';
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
    markQuizReady(g.lesson, false);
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

    const next = learnflow.lessonChunk(g.lesson);
    if (next.length) {
      g.nextChunk = next;
      finishGuided(g, { hasMore: true });
      return;
    }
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
    const isZh = lang && lang.getCode() === 'zh';
    const lv = Math.floor(g.lesson / 1000);
    const num = g.lesson % 1000;
    const { grammar } = Minna.core;
    const gKey = isZh ? `hsk${lv}-${num}` : (g.lesson <= 50 ? `m${g.lesson}` : g.lesson < 200 ? `n3-${g.lesson - 100}` : `n2-${g.lesson - 200}`);
    const hasGrammar = Boolean(grammar && grammar.byGroup && grammar.byGroup[gKey]);
    const firstTryOk = g.chunk.filter((w) => !g.misses[w.id]).length;
    const lp = learnflow.lessonProgress(g.lesson);
    const lpPct = lp.total ? Math.round((lp.learned / lp.total) * 100) : 0;
    const nextL = !hasMore && learnflow.nextLessonAfter ? learnflow.nextLessonAfter(g.lesson) : null;
    const checkSvg = '<svg class="w-8 h-8 text-success" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

    const left = `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center py-6">
          <div class="w-14 h-14 rounded-full bg-success/15 flex items-center justify-center mb-1">${checkSvg}</div>
          <h2 class="text-2xl font-bold">${hasMore ? `Xong ${g.chunk.length} từ!` : `Xong ${esc(vocab.label(g.lesson))}!`}</h2>
          <p class="text-sm opacity-80">Đúng <b>${firstTryOk}/${g.chunk.length}</b> câu ngay lần đầu${g.totalNewChars > 0 ? ` · thêm <b>${g.totalNewChars}</b> chữ Hán vào lịch ôn` : ''}</p>
          <div class="w-full rounded-box bg-base-200 p-3 mt-2 text-left">
            <div class="text-xs font-semibold mb-1.5">${esc(vocab.label(g.lesson))}: đã học ${lp.learned}/${lp.total} từ${lp.remaining === 0 ? ' · đã mở Flashcard của bài' : ''}</div>
            <progress class="progress progress-success w-full" value="${lpPct}" max="100"></progress>
          </div>
        </div>
      </div>`;

    const right = `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body p-4 divide-y divide-base-300">
          ${g.chunk.map((w) => {
            const missed = (g.misses[w.id] || 0) > 0;
            const pyHtml = isZh && tonedPinyinHtml ? tonedPinyinHtml(w.reading) : esc(w.reading);
            return `<div class="flex items-center gap-3 py-2 first:pt-0 last:pb-0">
              <span class="jp text-xl font-bold shrink-0">${esc(w.kanji || w.reading)}</span>
              <div class="min-w-0 flex-1">
                <span class="text-sm font-semibold mr-1.5">${pyHtml}</span>
                <span class="text-sm opacity-80">${esc(w.meaning)}</span>
              </div>
              <span class="badge badge-sm ${missed ? 'badge-warning badge-soft' : 'badge-success badge-soft'} shrink-0">${missed ? 'Ôn sớm' : 'Nhớ'}</span>
            </div>`;
          }).join('')}
        </div>
      </div>`;

    const foot = `
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-outline" data-gfin="learn">Nghỉ ở đây</button>
        ${hasMore ? '' : `<button type="button" class="btn btn-outline" data-gfin="cards" data-lesson="${g.lesson}">Flashcard bài này</button>`}
        ${hasGrammar ? `<button type="button" class="btn btn-outline" data-gfin="grammar" data-lesson="${g.lesson}">Ngữ pháp bài này</button>` : ''}
      </div>
      ${hasMore
        ? `<button type="button" class="btn btn-primary" data-gfin="next-chunk">Học nốt ${g.nextChunk.length} từ còn lại →</button>`
        : nextL
          ? `<button type="button" class="btn btn-primary" data-gfin="next-lesson" data-lesson="${nextL}">Học ${esc(vocab.label(nextL))} →</button>`
          : ''}`;

    const prevStep = g.step;
    g.step = 'done';
    renderGuidedFrame(g, { left, right, foot, countText: 'Hoàn thành!' });
    g.step = prevStep;
    setSay(null);
  }

  function renderGuided() {
    const g = session.guided;
    const isZh = lang && lang.getCode() === 'zh';
    const hanziMap = (isZh ? window.HANZI_ZH : window.KANJI) || {};

    if (g.step === 'intro') {
      const w = g.chunk[g.idx];
      seeWords(g, [w]);
      const chars = [...(w.kanji || '')].filter((c) => hanziMap[c]);
      const hvAll = chars.length && chars.every((c) => hanziMap[c] && hanziMap[c].hv)
        ? chars.map((c) => hanziMap[c].hv.split('/')[0].trim()).join(' ')
        : '';
      const pyHtml = isZh ? (tonedPinyinHtml ? tonedPinyinHtml(w.reading) : esc(w.reading)) : esc(w.reading);
      const romaji = !isZh && window.wanakana && window.wanakana.toRomaji ? window.wanakana.toRomaji(w.reading || '') : '';

      const left = `
        <div class="card bg-base-100 shadow-md">
          <div class="card-body items-center text-center py-8">
            ${vocabPic(w, { size: 120, cls: 'vocab-pic-intro' })}
            <div class="jp text-6xl font-bold leading-tight">${esc(w.kanji || w.reading)}</div>
            <div class="text-2xl font-semibold mt-1 jp">${pyHtml}${romaji ? `<span class="text-sm font-normal opacity-60 ml-2">${esc(romaji)}</span>` : ''}</div>
            ${hvAll ? `<div class="text-xs font-semibold uppercase tracking-wider opacity-65 mt-1">${esc(hvAll)}</div>` : ''}
            <div class="text-xl mt-2">${esc(w.meaning)}</div>
            ${(() => {
              // 4 nút trên một hàng, chiều rộng bằng nhau: Nghe · Nghe chậm · Ôn tập · Từ khó.
              const rs = progress.reviewState ? progress.reviewState(w.id) : 'none';
              const hard = progress.isHard ? progress.isHard(w.id) : false;
              const reviewBtn = rs === 'active'
                ? '<button type="button" class="gs-act is-on-ok" disabled title="Từ này đã có lịch ôn"><span class="gs-act-ico">✓</span><span class="gs-act-lbl">Đang ôn</span></button>'
                : `<button type="button" class="gs-act${rs === 'added' ? ' is-on-ok' : ''}" data-g="review" aria-pressed="${rs === 'added'}" title="Thêm vào Ôn tập (phím R)"><span class="gs-act-ico">${rs === 'added' ? '✓' : '+'}</span><span class="gs-act-lbl">${rs === 'added' ? 'Đã thêm' : 'Ôn tập'}</span></button>`;
              return `<div class="gs-acts mt-4">
                <button type="button" class="gs-act is-main" data-g="say" title="Nghe (phím Space)"><span class="gs-act-ico">🔊</span><span class="gs-act-lbl">Nghe</span></button>
                <button type="button" class="gs-act" data-g="say-slow" title="Nghe chậm"><span class="gs-act-ico">🐢</span><span class="gs-act-lbl">Nghe chậm</span></button>
                ${reviewBtn}
                <button type="button" class="gs-act${hard ? ' is-on-warn' : ''}" data-g="hard" aria-pressed="${hard}" title="Lưu vào Từ khó (phím H)"><span class="gs-act-ico">${hard ? '★' : '☆'}</span><span class="gs-act-lbl">${hard ? 'Đã lưu khó' : 'Từ khó'}</span></button>
              </div>`;
            })()}
          </div>
        </div>`;

      const charsHtml = chars.length ? `
        <div>
          <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1.5">Từng chữ (bấm để xem chi tiết)</div>
          <div class="grid grid-cols-1 ${isZh ? 'sm:grid-cols-2' : ''} gap-2">
            ${chars.map((c) => {
              const d = hanziMap[c];
              if (isZh) {
                return `<button type="button" class="flex items-center gap-2.5 p-2.5 rounded-box bg-base-100 border border-base-300 hover:border-primary text-left" data-hanzi-char="${esc(c)}">
                  <span class="jp text-2xl font-bold shrink-0">${esc(c)}</span>
                  <span class="min-w-0">
                    <span class="block text-sm font-semibold">${tonedPinyinHtml ? tonedPinyinHtml(d.py) : esc(d.py || '')}</span>
                    <span class="block text-xs opacity-70 truncate">${esc(d.hv || '')} · ${esc(d.vi || '')}</span>
                  </span>
                </button>`;
              }
              const onkun = [d.on && `On: ${d.on}`, d.kun && `Kun: ${d.kun}`].filter(Boolean).join(' · ');
              const tip = d.s ? (d.s.length > 120 ? `${d.s.slice(0, 117)}…` : d.s) : '';
              return `<button type="button" class="flex items-start gap-2.5 p-2.5 rounded-box bg-base-100 border border-base-300 hover:border-primary text-left" data-hanzi-char="${esc(c)}">
                <span class="jp text-2xl font-bold shrink-0">${esc(c)}</span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-semibold">${esc(d.hv || '')} · ${esc(d.m || '')}</span>
                  ${onkun ? `<span class="block text-xs opacity-75 jp">${esc(onkun)}</span>` : ''}
                  ${tip ? `<span class="block text-xs opacity-65 mt-0.5">${esc(tip)}</span>` : ''}
                </span>
              </button>`;
            }).join('')}
          </div>
        </div>` : '';

      const ex = w.ex;
      let exHtml = '';
      if (Array.isArray(ex) && ex.length >= 3) {
        if (isZh) {
          const [sent, py, vi] = ex;
          const cleanWord = String(w.kanji || '').replace(/[（(][^）)]*[）)]/g, '').trim();
          const sentHtml = cleanWord && sent.includes(cleanWord)
            ? sent.split(cleanWord).map(esc).join(`<b>${esc(cleanWord)}</b>`)
            : esc(sent);
          exHtml = `
            <div>
              <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1.5">Câu ví dụ</div>
              <div class="rounded-box bg-warning/10 border border-warning/30 p-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="jp text-base font-medium">${sentHtml}</div>
                  <button type="button" class="btn btn-xs btn-circle btn-ghost shrink-0" data-g="say-ex" aria-label="Nghe câu ví dụ">🔊</button>
                </div>
                <div class="text-xs mt-1">${tonedPinyinHtml ? tonedPinyinHtml(py) : esc(py)}</div>
                <div class="text-xs opacity-80 mt-0.5">${esc(vi)}</div>
              </div>
            </div>`;
        } else {
          const [sent, marked, vi] = ex;
          const clean = (s) => String(s || '').replace(/[～〜]/g, '').replace(/[\[(（][^\]\)）]*[\])）]/g, '').trim();
          const ck = clean(w.kanji);
          const cr = clean(w.reading);
          const boldTarget = (ck && sent.includes(ck)) ? ck : (cr && sent.includes(cr)) ? cr : '';
          const sentHtml = rubyMarked ? rubyMarked(marked || sent, boldTarget) : esc(sent);
          const furiCls = progress.config.furigana === false ? ' furi-off' : '';
          exHtml = `
            <div class="${furiCls.trim()}">
              <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1.5">Câu ví dụ</div>
              <div class="rounded-box bg-warning/10 border border-warning/30 p-3">
                <div class="flex items-start justify-between gap-2">
                  <div class="jp text-base font-medium furi">${sentHtml}</div>
                  <button type="button" class="btn btn-xs btn-circle btn-ghost shrink-0" data-g="say-ex" aria-label="Nghe câu ví dụ">🔊</button>
                </div>
                <div class="text-xs opacity-80 mt-0.5">${esc(vi)}</div>
              </div>
            </div>`;
        }
      }

      const right = `
        <div class="space-y-4">
          ${charsHtml}
          ${exHtml}
        </div>`;

      const foot = `
        ${g.idx > 0 ? '<button type="button" class="gs-nav gs-nav-prev" data-g="prev-intro" aria-label="Từ trước"><span class="gs-nav-ico" aria-hidden="true">‹</span><span>Từ trước</span></button>' : '<span></span>'}
        <button type="button" class="gs-nav gs-nav-next" data-g="next-intro"><span>${g.idx + 1 < g.chunk.length ? 'Từ tiếp' : (progress.config.zhWriteStep !== false ? 'Sang tập viết' : 'Xong bài')}</span><kbd class="gs-nav-kbd hidden sm:inline-flex">Enter</kbd><span class="gs-nav-ico" aria-hidden="true">›</span></button>`;

      renderGuidedFrame(g, { left, right, foot, countText: `Từ ${g.idx + 1}/${g.chunk.length}` });
      setSay(w);
      if (g.spokenIdx !== g.idx) {
        g.spokenIdx = g.idx;
        speak(w);
      }
      return;
    }

    if (g.step === 'write') {
      const ch = g.chars[g.charIdx];
      const d = hanziMap[ch] || {};
      const parentWord = g.chunk.find((w) => (w.kanji || '').includes(ch));
      if (!isZh) {
        const totalStrokes = (d.p && d.p.length) || 0;
        const onkun = [d.on && `On: ${d.on}`, d.kun && `Kun: ${d.kun}`].filter(Boolean).join(' · ');
        const left = `
          <div class="card bg-base-100 shadow-md">
            <div class="card-body items-center">
              <div class="hw-mi-box"><div class="hw-quiz-box flex items-center justify-center" id="g-kt-box"></div></div>
              <div class="flex items-center justify-between w-full max-w-[260px] text-sm mt-2">
                <span class="font-semibold" id="g-hw-stroke">Nét 0 / ${totalStrokes}</span>
                <span class="text-success font-semibold" id="g-hw-msg"></span>
              </div>
            </div>
          </div>`;
        const charChips = g.chars.map((c, idx) => `<span class="lz-wchip ${idx === g.charIdx ? 'is-cur' : idx < g.charIdx ? 'is-seen' : ''}">${esc(c)}</span>`).join('');
        const right = `
          <div class="space-y-3">
            <div>
              <div class="flex items-baseline gap-2">
                <span class="jp text-4xl font-bold">${esc(ch)}</span>
                <span class="text-lg font-semibold uppercase">${esc(d.hv || '')}</span>
              </div>
              <div class="text-sm opacity-85 mt-0.5">${esc(d.m || '')}${parentWord ? ` · có trong <span class="jp font-semibold">${esc(parentWord.kanji)}</span>` : ''}</div>
              ${onkun ? `<div class="text-xs opacity-70 mt-0.5 jp">${esc(onkun)}</div>` : ''}
            </div>
            <div class="rounded-box bg-base-200 p-3 text-sm">
              <div class="font-bold mb-1">Cách viết</div>
              <p class="opacity-80">Tự viết theo nét mẫu mờ trên ô lưới (không chấm điểm tự động). Bấm Xem mẫu để xem thứ tự nét.</p>
            </div>
            <div>
              <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1.5">Kanji trong bài</div>
              <div class="lz-words">${charChips}</div>
            </div>
          </div>`;
        const foot = `
          <button type="button" class="btn btn-ghost" data-g="skip-write">Bỏ qua</button>
          <div class="flex flex-wrap gap-2">
            <button type="button" class="btn btn-outline" data-g="reset-write">Viết lại</button>
            <button type="button" class="btn btn-outline" data-g="show-write">Xem mẫu</button>
            <button type="button" class="btn btn-primary" id="g-write-next" data-g="next-write" disabled>Xong</button>
          </div>`;
        renderGuidedFrame(g, { left, right, foot, countText: `Chữ ${g.charIdx + 1}/${g.chars.length}` });
        setSay(null);
        const kt = Minna.ui.kanjiTrace;
        thisKanjiTrace = kt ? kt.mount(byId('g-kt-box'), ch, {
          onStroke: (s, t) => {
            const stEl = byId('g-hw-stroke');
            if (stEl) stEl.textContent = `Nét ${s} / ${t}`;
          },
          onDone: () => {
            const msg = byId('g-hw-msg');
            if (msg) msg.textContent = 'Đã đủ nét!';
            const nxt = byId('g-write-next');
            if (nxt) nxt.disabled = false;
          },
        }) : null;
        return;
      }

      const totalStrokes = (window.HANZI_WRITER_DATA && window.HANZI_WRITER_DATA[ch] && window.HANZI_WRITER_DATA[ch].strokes.length) || 0;
      const left = `
        <div class="card bg-base-100 shadow-md">
          <div class="card-body items-center">
            <div class="hw-mi-box"><div class="hw-quiz-box" id="g-hw-box"></div></div>
            <div class="flex items-center justify-between w-full max-w-[260px] text-sm mt-2">
              <span class="font-semibold" id="g-hw-stroke">Nét 0 / ${totalStrokes}</span>
              <span class="text-success font-semibold" id="g-hw-msg"></span>
            </div>
          </div>
        </div>`;

      const charChips = g.chars.map((c, idx) => `<span class="lz-wchip ${idx === g.charIdx ? 'is-cur' : idx < g.charIdx ? 'is-seen' : ''}">${esc(c)}</span>`).join('');
      const right = `
        <div class="space-y-3">
          <div>
            <div class="flex items-baseline gap-2">
              <span class="jp text-4xl font-bold">${esc(ch)}</span>
              <span class="text-xl font-semibold">${tonedPinyinHtml ? tonedPinyinHtml(d.py) : esc(d.py || '')}</span>
              <span class="text-xs font-semibold uppercase opacity-65">${esc(d.hv || '')}</span>
            </div>
            <div class="text-sm opacity-80 mt-0.5">${esc(d.vi || '')}${parentWord ? ` · có trong <span class="jp font-semibold">${esc(parentWord.kanji)}</span>` : ''}</div>
          </div>
          <div class="rounded-box bg-base-200 p-3 text-sm">
            <div class="font-bold mb-1">Cách viết</div>
            <p class="opacity-80">Viết theo chữ mờ, từng nét theo thứ tự. Sai 3 lần app sẽ chỉ nét đúng. Dùng chuột hoặc bút cảm ứng.</p>
          </div>
          <div>
            <div class="text-xs font-semibold uppercase tracking-wide opacity-60 mb-1.5">Chữ mới trong bài</div>
            <div class="lz-words">${charChips}</div>
          </div>
        </div>`;

      const foot = `
        <button type="button" class="btn btn-ghost" data-g="skip-write">Bỏ qua bước viết</button>
        <div class="flex gap-2">
          <button type="button" class="btn btn-outline" data-g="show-write">Xem mẫu</button>
          <button type="button" class="btn btn-primary" id="g-write-next" data-g="next-write" disabled>Tiếp</button>
        </div>`;

      renderGuidedFrame(g, { left, right, foot, countText: `Chữ ${g.charIdx + 1}/${g.chars.length}` });
      setSay(null);
      const hw = Minna.ui.hanziWriter;
      const runQuiz = () => {
        const writer = hw && hw.create(byId('g-hw-box'), ch, 240);
        if (!writer) return;
        thisGuidedWriter = writer;
        hw.startQuiz(writer, ch, (res) => {
          if (Minna.core.progress.recordWriting) Minna.core.progress.recordWriting(ch, res.correct, res.total);
          const msg = byId('g-hw-msg');
          if (msg) msg.textContent = `Xong! ${res.correct}/${res.total} nét`;
          const nxt = byId('g-write-next');
          if (nxt) nxt.disabled = false;
        }, (st) => {
          const stEl = byId('g-hw-stroke');
          if (stEl) stEl.textContent = `Nét ${st.strokeNum} / ${st.total}`;
          const msg = byId('g-hw-msg');
          if (msg) msg.textContent = 'Đúng rồi!';
        });
      };
      runQuiz();
      return;
    }

    if (g.step === 'ready') {
      const { grammar } = Minna.core;
      const gKey = isZh ? `hsk${Math.floor(g.lesson / 1000)}-${g.lesson % 1000}` : (g.lesson <= 50 ? `m${g.lesson}` : g.lesson < 200 ? `n3-${g.lesson - 100}` : `n2-${g.lesson - 200}`);
      const hasGrammar = Boolean(grammar && grammar.byGroup && grammar.byGroup[gKey]);
      const left = `
        <div class="card bg-base-100 shadow-md">
          <div class="card-body items-center text-center py-8">
            <div class="text-4xl">🎉</div>
            <h2 class="text-2xl font-bold mt-1">Đã học hết ${g.chunk.length} từ của ${esc(vocab.label(g.lesson))}</h2>
            <p class="text-sm opacity-80">Bạn muốn làm gì tiếp?</p>
            <p class="text-xs opacity-65">Từ được tính là "đã học" sau khi làm kiểm tra. Lúc nào muốn, bấm "Làm kiểm tra" ở trang bài.</p>
          </div>
        </div>`;
      const right = `
        <div class="flex flex-col gap-2">
          <button type="button" class="btn btn-primary btn-lg" data-g="go-quiz">Tới kiểm tra →</button>
          ${hasGrammar ? `<button type="button" class="btn btn-outline btn-lg" data-gfin="grammar" data-lesson="${g.lesson}">Học ngữ pháp ${esc(vocab.label(g.lesson))}</button>` : ''}
          <button type="button" class="btn btn-ghost btn-lg" data-g="back-lesson">← Quay lại trang bài</button>
        </div>`;
      renderGuidedFrame(g, { left, right, foot: '<span></span><span></span>', countText: `${g.chunk.length} từ` });
      setSay(null);
      return;
    }

    // step === 'quiz'
    if (!g.quizQueue.length) return completeGuidedChunk(g);
    const q = g.quizQueue[0];
    const w = q.word;
    const ans = g.answered;
    const qPrompt = q.qType === 'choice'
      ? 'Từ này nghĩa là gì?'
      : q.qType === 'reverse'
        ? 'Chọn chữ đúng'
        : q.qType === 'listen'
          ? 'Nghe rồi chọn từ đúng'
          : q.qType === 'sentence'
            ? 'Chọn từ điền vào chỗ trống'
            : (isZh ? 'Gõ pinyin' : 'Gõ cách đọc');
    const qv = Minna.views.quiz;
    const left = `
      <div class="card bg-base-100 shadow-md">
        <div class="card-body items-center text-center py-8">
          <p class="text-sm font-semibold opacity-70">${qPrompt}</p>
          ${q.qType === 'reverse'
            ? `<div class="text-2xl font-bold mt-2">${esc(w.meaning)}</div>`
            : q.qType === 'listen'
              ? `<button type="button" class="btn btn-circle btn-primary w-20 h-20 text-3xl mt-3" data-g="say" aria-label="Nghe lại">🔊</button><div class="text-xs opacity-65 mt-2">Bấm để nghe lại (phím Space)</div>`
              : q.qType === 'sentence'
                ? `<div class="mt-2">${qv.blankHtml(q.data.blank, Boolean(ans))}</div>`
                : `<div class="jp text-6xl font-bold mt-2">${esc(w.kanji || w.reading)}</div>`}
          ${q.qType !== 'type' && q.qType !== 'listen'
            ? `<button type="button" class="btn btn-sm btn-outline mt-4" data-g="say" ${ans ? '' : 'disabled'}>🔊 Nghe</button>`
            : ''}
        </div>
      </div>`;

    let right = '';
    if (q.qType === 'type') {
      right = `
        <form class="flex flex-col gap-2" data-g="type-form" autocomplete="off">
          <input class="input input-lg w-full" id="g-type-in" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${isZh ? 'Gõ pinyin, ví dụ: nihao' : 'Gõ romaji, ví dụ: sensei'}" ${ans ? 'disabled' : ''}>
          <button class="btn btn-lg btn-primary" type="submit" ${ans ? 'disabled' : ''}>Trả lời</button>
        </form>`;
    } else {
      const rightOpt = q.qType === 'choice' ? w.meaning : q.data.answer;
      right = `<div class="space-y-2">${q.data.options.map((opt, i) => {
        let cls = '';
        if (ans) {
          if (opt === rightOpt) cls = ' is-ok';
          else if (opt === ans.picked) cls = ' is-bad';
        }
        return `<button type="button" class="gs-opt${cls}" data-gopt="${i}" ${ans ? 'disabled' : ''}>
          <kbd class="kbd kbd-sm shrink-0">${i + 1}</kbd>
          <span class="${q.qType === 'choice' ? 'font-semibold' : 'jp text-xl font-bold'}">${esc(opt)}</span>
        </button>`;
      }).join('')}
      <p class="text-xs opacity-65 pt-1">Bấm phím 1–4 để chọn. Câu sai sẽ được hỏi lại ở cuối bài.</p></div>`;
    }

    const pyAns = isZh ? (tonedPinyinHtml ? tonedPinyinHtml(w.reading) : esc(w.reading)) : esc(w.reading);
    const foot = ans
      ? `<div class="gs-fb ${ans.ok ? 'gs-fb-ok' : 'gs-fb-bad'}">
          <div><b>${ans.ok ? 'Chính xác!' : 'Chưa đúng'}</b> <span class="jp font-semibold ml-1">${esc(w.kanji || '')}</span> <span class="font-semibold">${pyAns}</span> = ${esc(w.meaning)}</div>
          <button type="button" class="btn ${ans.ok ? 'btn-success' : 'btn-error'}" data-g="next-quiz">Tiếp <kbd class="kbd kbd-xs hidden sm:inline-flex ml-1">Enter</kbd></button>
        </div>`
      : '<span></span><span></span>';

    renderGuidedFrame(g, { left, right, foot, countText: `Câu ${g.chunk.length - g.quizQueue.length + 1}/${g.chunk.length}` });
    setSay(ans || q.qType === 'listen' ? w : null);
    if (q.qType === 'listen' && !ans && g.spokenFor !== q) { g.spokenFor = q; speak(w); }
    if (q.qType === 'type' && !ans) {
      const inp = byId('g-type-in');
      if (inp) {
        if (!isZh && window.wanakana) window.wanakana.bind(inp, { IMEMode: true });
        inp.focus();
      }
    }
  }

  function render() {
    if (session && session.kind === 'hardcheck' && Minna.views.hardcheck) return Minna.views.hardcheck.render();
    if (session && session.kind === 'guided') return renderGuided();
    const word = currentWord();
    if (!word) return finish();

    byId('s-title').textContent = TITLES[session.kind] || 'Học';
    byId('s-count').hidden = false;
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
      if (!isNew && !failedBefore && progress.recordMistake) progress.recordMistake(id, 'forgot');
      session.failed.add(id);
      session.queue.splice(Math.min(session.queue.length, REQUEUE_GAP), 0, id);
    } else {
      if (isNew && !session.learned.includes(id)) session.learned.push(id);
      if (practice) { /* ôn thêm: không đổi lịch */ }
      else if (isNew) progress.grade(id, failedBefore ? Grade.HARD : gradeValue);
      else if (!failedBefore) progress.grade(id, gradeValue);
      if (!isNew && !failedBefore && progress.recordCorrect) progress.recordCorrect(id);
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
    const plan = (finished && finished.thenGuided && learnflow) ? learnflow.todayPlan() : null;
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

  /** Nút loa (Nghe / Nghe chậm / Nghe câu ví dụ): nhấn Enter khi đang focus nút này không được đọc lại. */
  function isSayButton(t) {
    return !!(t && t.closest && t.closest('[data-g="say"], [data-g="say-slow"], [data-g="say-ex"], #s-say'));
  }

  function onKey(e, onButton) {
    if (!session) return;
    if (session.kind === 'hardcheck' && Minna.views.hardcheck) {
      Minna.views.hardcheck.onKey(e);
      return;
    }
    // Chỉ phím Space mới đọc: chặn Enter "bấm lại" nút loa đang được focus (tránh đọc 2 lần).
    if (e.key === 'Enter' && isSayButton(e.target)) e.preventDefault();
    if (session.kind === 'guided') {
      if (e.target && e.target.tagName === 'INPUT') return;
      const g = session.guided;
      if (g.step === 'intro') {
        if (e.key === ' ') { e.preventDefault(); if (sayWord) speak(sayWord); }
        else if ((e.key === 'r' || e.key === 'R') && progress.toggleReview) {
          const w = g.chunk[g.idx];
          if (w && progress.reviewState(w.id) !== 'active') { progress.toggleReview(w.id); Minna.views.review.updateBadge(); renderGuided(); }
        } else if ((e.key === 'h' || e.key === 'H') && progress.toggleHard) {
          const w = g.chunk[g.idx];
          if (w) { progress.toggleHard(w.id); renderGuided(); }
        } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(onButton && !isSayButton(e.target)))) {
          e.preventDefault();
          advanceGuidedIntro();
        } else if (e.key === 'ArrowLeft' && g.idx > 0) {
          e.preventDefault();
          g.idx -= 1;
          if (guidedState) guidedState.save(g);
          renderGuided();
        }
      } else if (g.step === 'ready') {
        if (e.key === 'Enter' && !onButton) { e.preventDefault(); openLessonQuiz(g.lesson); }
      } else if (g.step === 'quiz') {
        const q = g.quizQueue[0];
        if (!q) return;
        if (e.key === ' ') { e.preventDefault(); if (sayWord) speak(sayWord); }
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
      : q.qType === 'type'
        ? Minna.views.quiz.checkTypeAnswer(w, picked)
        : picked === q.data.answer;
    if (!ok) {
      if (!q.retry) {
        g.misses[w.id] = (g.misses[w.id] || 0) + 1;
        g.totalWrong += 1;
        const isZh = Minna.core.lang && Minna.core.lang.getCode() === 'zh';
        if (g.misses[w.id] === 1 && progress.recordMistake) {
          const kind = q.qType === 'choice'
            ? 'meaning'
            : q.qType !== 'type'
              ? 'char'
              : (isZh && Minna.core.pinyin && Minna.core.pinyin.typeMistakeKind ? Minna.core.pinyin.typeMistakeKind(w, picked) : 'read');
          const extra = q.qType === 'reverse' ? picked : '';
          progress.recordMistake(w.id, kind, extra);
        }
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
    if (!g.answered.ok && !q.retry) g.quizQueue.push({ ...q, retry: true });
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
        <p class="py-2 opacity-80">Từ đã kiểm tra xong vẫn được lưu; từ chưa kiểm tra sẽ học lại lần sau.</p>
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
          } else enterGuidedReady(g);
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
        if (dest === 'next-lesson') {
          const nextL = Number(gfin.dataset.lesson) || learnflow.currentLesson();
          session = null;
          if (guidedState) guidedState.clear();
          startGuided({ lesson: nextL, ignoreQuota: false });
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
        const jumpBtn = e.target.closest('[data-g-jump]');
        if (jumpBtn) {
          g.idx = Number(jumpBtn.dataset.gJump);
          if (guidedState) guidedState.save(g);
          renderGuided();
          return;
        }
        const gBtn = e.target.closest('[data-g]');
        if (gBtn) {
          const act = gBtn.dataset.g;
          if (act === 'say') { if (sayWord) speak(sayWord); }
          else if (act === 'say-slow') { if (sayWord) speak(sayWord, { slow: true }); }
          else if (act === 'say-ex') {
            const w = g.chunk[g.idx];
            if (w && w.ex && speakExample) speakExample(lang ? lang.getCode() : 'ja', w.ex);
          } else if (act === 'prev-intro' && g.idx > 0) {
            g.idx -= 1;
            if (guidedState) guidedState.save(g);
            renderGuided();
          } else if (act === 'next-intro') advanceGuidedIntro();
          else if (act === 'show-write') {
            if (thisKanjiTrace) thisKanjiTrace.play();
            else if (thisGuidedWriter) thisGuidedWriter.animateCharacter({ onComplete: () => { renderGuided(); } });
          } else if (act === 'reset-write' && thisKanjiTrace) {
            thisKanjiTrace.reset();
            const msg = byId('g-hw-msg');
            if (msg) msg.textContent = '';
            const nxt = byId('g-write-next');
            if (nxt) nxt.disabled = true;
          } else if (act === 'skip-write' || act === 'next-write') {
            if (act === 'next-write' && g.charIdx + 1 < g.chars.length) {
              g.charIdx += 1;
              if (guidedState) guidedState.save(g);
              renderGuided();
            } else enterGuidedReady(g);
          } else if (act === 'next-quiz') advanceGuidedQuiz();
          else if (act === 'go-quiz') openLessonQuiz(g.lesson);
          else if (act === 'review') {
            const w = g.chunk[g.idx];
            if (w && progress.toggleReview) progress.toggleReview(w.id);
            Minna.views.review.updateBadge();
            renderGuided();
          }
          else if (act === 'hard') {
            const w = g.chunk[g.idx];
            if (w && progress.toggleHard) progress.toggleHard(w.id);
            renderGuided();
          }
          else if (act === 'back-lesson') {
            session = null;
            if (guidedState) guidedState.clear();
            lastFrom = 'learn';
            Minna.router.go('learn');
          }
          return;
        }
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
