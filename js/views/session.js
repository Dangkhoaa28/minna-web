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
  const { progress, vocab, srs } = Minna.core;
  const { flashcard, japaneseFace, answerFace, emptyState, speak, isSpeakKey } = Minna.ui.components;
  const { Grade } = srs;

  const REQUEUE_GAP = 3;
  let session = null;
  let lastFrom = 'today';
  let quizIds = []; // từ mới vừa học xong trong phiên (để kiểm tra ngay)
  /** Trang đã mở phiên học (để quay về đúng chỗ). */
  const origin = () => (session ? session.from : lastFrom) || 'today';
  let kanjiPanel = null;

  const currentWord = () => (session && session.queue.length ? vocab.byId[session.queue[0]] : null);

  const TITLES = { daily: 'Học hôm nay', review: 'Ôn tập hôm nay', learn: 'Học từ mới', hard: 'Ôn từ hay quên', practice: 'Ôn thêm (không đổi lịch)' };

  /** Từ mới của các bài đã chọn. `onlyQuota`: chỉ lấy đủ chỉ tiêu còn lại hôm nay. */
  function newWords(onlyQuota) {
    const limit = onlyQuota ? progress.newLeftToday() : (progress.newLeftToday() || progress.config.newPerDay);
    return vocab.wordsOf(progress.config.learnLessons)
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
    return progress.dueIds().length + newWords(true).length;
  }

  function start(kind, ids = []) {
    const queue = buildQueue(kind, ids);
    if (!queue.length) return;
    const newIds = new Set(queue.filter((id) => !progress.cardOf(id)));
    const from = Minna.router.current === 'session' ? (session && session.from) || 'today' : Minna.router.current;
    session = { kind, from, queue, newIds, learned: [], total: queue.length, done: 0, failed: new Set(), flipped: false };
    Minna.router.go('session');
  }

  function isActive() {
    return !!session;
  }

  function render() {
    const word = currentWord();
    if (!word) return finish();

    byId('s-title').textContent = TITLES[session.kind] || 'Học';
    byId('s-count').textContent = `Còn ${session.queue.length} thẻ · xong ${session.done}/${session.total}`;
    byId('s-stage').innerHTML = flashcard({
      id: 's-card',
      front: japaneseFace(word),
      back: answerFace(word),
      tag: session.newIds.has(word.id) ? `${vocab.label(word.lesson)} · từ mới` : vocab.label(word.lesson),
      hint: 'Nhớ nghĩa rồi bấm để lật',
      flipped: session.flipped,
    });
    byId('s-card').addEventListener('click', flip);
    renderButtons();
    kanjiPanel.show(word);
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

    if (gradeValue === Grade.AGAIN) {
      // Từ đã học: chỉ hạ lịch ôn ở lần quên đầu tiên. Từ mới: chưa tạo thẻ cho đến khi nhớ.
      if (!practice && !isNew && !failedBefore) progress.grade(id, Grade.AGAIN);
      session.failed.add(id);
      session.queue.splice(Math.min(session.queue.length, REQUEUE_GAP), 0, id);
    } else {
      if (isNew && !session.learned.includes(id)) session.learned.push(id);
      if (practice) { /* ôn thêm: không đổi lịch */ }
      else if (isNew) progress.grade(id, failedBefore ? Grade.HARD : gradeValue);
      else if (!failedBefore) progress.grade(id, gradeValue);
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
    byId('s-stage').innerHTML = emptyState(`
      <h2 class="card-title text-2xl">${esc(title)}</h2><p class="opacity-80">${esc(detail)}</p>
      <div class="flex flex-wrap justify-center gap-2 mt-2">
        ${quizIds.length ? `<button class="btn btn-primary" data-action="quiz">Kiểm tra ngay ${quizIds.length} từ vừa học</button>` : ''}
        <button class="btn ${quizIds.length ? 'btn-outline' : 'btn-primary'}" data-action="home">Về trang ${back}</button>
      </div>`);
    byId('s-btns').innerHTML = '';
    byId('s-count').textContent = '';
    kanjiPanel.show(null);
  }

  function onKey(e, onButton) {
    if (!session) return;
    if (isSpeakKey(e)) {
      speak(currentWord());
    } else if (e.key === ' ' || (e.key === 'Enter' && !onButton)) {
      e.preventDefault();
      flip();
    } else if (session.flipped && ['1', '2', '3', '4'].includes(e.key)) {
      answer(Number(e.key) - 1);
    }
  }

  function init() {
    kanjiPanel = new Minna.ui.KanjiPanel(byId('s-kp'));
    byId('s-btns').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (btn.dataset.action === 'flip') flip();
      else if (btn.dataset.grade !== undefined) answer(Number(btn.dataset.grade));
    });
    byId('s-stage').addEventListener('click', (e) => {
      if (e.target.closest('[data-action="home"]')) Minna.router.go(origin());
      else if (e.target.closest('[data-action="quiz"]')) Minna.views.quiz.startWith(quizIds);
    });
    byId('s-exit').addEventListener('click', () => { const back = origin(); lastFrom = back; session = null; Minna.router.go(back); });
    byId('s-say').addEventListener('click', () => speak(currentWord()));
  }

  Minna.views.session = { init, render, start, isActive, onKey, dailyCount, origin };
})(window.Minna);
