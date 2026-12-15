/** Trang "Flashcard": lật thẻ tự do, đánh dấu thuộc/chưa thuộc, danh sách từ. */
(function (Minna) {
  'use strict';

  const { byId, shuffle, escapeHtml: esc } = Minna.core.utils;
  const { progress, vocab, srs, lang, learnflow } = Minna.core;
  const { flashcard, japaneseFace, answerFace, lessonChips, bindLessonChips, onSwipe, emptyState, speak, isSpeakKey, vocabPic } = Minna.ui.components;
  const { Status } = progress;
  const isZh = lang && lang.getCode() === 'zh';

  let paramLesson = null;
  // Có bài trong đường dẫn (#learn/cards/26) thì xem bộ flashcard đầy đủ của riêng bài đó.
  const activeLessons = () => (paramLesson
    ? [paramLesson]
    : isZh && learnflow
      ? [learnflow.currentLesson()].filter(Boolean)
      : progress.config.cardLessons);

  const STATUS_LABEL = { [Status.KNOWN]: 'Đã thuộc', [Status.LEARNING]: 'Đang học', [Status.NEW]: 'Chưa học' };
  const STATUS_CLASS = { [Status.KNOWN]: 'status-success', [Status.LEARNING]: 'status-warning', [Status.NEW]: '' };
  const deck = { words: [], pos: 0, flipped: false, shuffled: false };
  let kanjiPanel = null;

  const current = () => deck.words[deck.pos] || null;

  /** Dựng lại bộ thẻ; nếu keepPosition thì cố giữ thẻ đang xem. */
  function rebuild(keepPosition) {
    const cfg = progress.config;
    const currentId = current()?.id;
    let words = vocab.wordsOf(activeLessons());
    if (cfg.cardsOnlyUnknown) words = words.filter((w) => progress.statusOf(w.id) !== Status.KNOWN);
    if (deck.shuffled) shuffle(words);
    deck.words = words;
    deck.pos = 0;
    if (keepPosition && currentId) {
      const i = words.findIndex((w) => w.id === currentId);
      if (i >= 0) deck.pos = i;
    }
    deck.flipped = false;
    renderCard();
    renderTable();
  }

  function renderCard() {
    const cfg = progress.config;
    const lessons = activeLessons();
    const showChips = !isZh && !paramLesson;
    byId('c-chips').hidden = !showChips;
    if (showChips) byId('c-chips').innerHTML = lessonChips(lessons, 'known');
    const stage = byId('c-stage');
    const word = current();
    if (!word) {
      stage.innerHTML = emptyState(`<p class="opacity-80">${lessons.length
        ? 'Bạn đã thuộc hết từ trong các bài đã chọn. Tắt "Chỉ từ chưa thuộc" để xem lại.'
        : 'Chọn ít nhất một bài ở trên để bắt đầu.'}</p>`);
      kanjiPanel.show(null);
      return;
    }
    const tag = `${vocab.label(word.lesson)} · ${deck.pos + 1}/${deck.words.length}`;
    stage.innerHTML = flashcard({
      id: 'c-card',
      front: cfg.cardsReverse ? `${vocabPic(word, { size: 72 })}<div class="vi front-only">${esc(word.meaning)}</div>` : japaneseFace(word),
      back: answerFace(word, { showMeaning: !cfg.cardsReverse, pic: !cfg.cardsReverse }),
      tag,
      flipped: deck.flipped,
      stamped: progress.statusOf(word.id) === Status.KNOWN,
    });
    const card = byId('c-card');
    card.addEventListener('click', flip);
    onSwipe(card, move);
    kanjiPanel.show(word);
  }

  function renderTable() {
    const lessons = [...activeLessons()].sort((a, b) => a - b);
    byId('c-lh').textContent = lessons.length
      ? `Danh sách từ (${lessons.length === 1 ? vocab.title(lessons[0]) : lessons.length + ' bài'})`
      : 'Danh sách từ';
    byId('c-tb').innerHTML = vocab.wordsOf(lessons).map((w) => {
      const s = progress.statusOf(w.id);
      return `<tr>
        <td class="w-10 p-1 text-center">${vocabPic(w, { size: 32 })}</td>
        <td class="jp">${isZh ? Minna.ui.components.clickableHanzi(w) : esc(w.kanji || w.reading)}</td>
        <td class="jp hidden sm:table-cell">${w.kanji ? esc(w.reading) : ''}</td>
        <td>${esc(w.meaning)}</td>
        <td>${esc(vocab.label(w.lesson))}</td>
        <td><span class="status ${STATUS_CLASS[s]}" title="${STATUS_LABEL[s]}" aria-label="${STATUS_LABEL[s]}"></span></td>
      </tr>`;
    }).join('');
  }

  function flip() {
    if (!current()) return;
    deck.flipped = !deck.flipped;
    byId('c-card').classList.toggle('flip', deck.flipped);
  }

  function move(step) {
    if (!deck.words.length) return;
    deck.pos = (deck.pos + step + deck.words.length) % deck.words.length;
    deck.flipped = false;
    renderCard();
  }

  function mark(known) {
    const word = current();
    if (!word) return;
    if (known) progress.markKnown(word.id);
    else progress.grade(word.id, srs.Grade.AGAIN);
    renderTable();
    if (known && progress.config.cardsOnlyUnknown) {
      deck.words.splice(deck.pos, 1);
      if (deck.pos >= deck.words.length) deck.pos = 0;
      deck.flipped = false;
      renderCard();
    } else {
      move(1);
    }
  }

  function render(param = '') {
    paramLesson = param && /^\d+$/.test(param) && vocab.byLesson[Number(param)] ? Number(param) : null;
    byId('c-onlyU').checked = progress.config.cardsOnlyUnknown;
    byId('c-rev').checked = progress.config.cardsReverse;
    byId('c-pics').checked = progress.config.showPics !== false;
    rebuild(true);
  }

  function onKey(e, onButton) {
    if (isSpeakKey(e)) speak(current());
    else if (e.key === ' ' && !onButton) {
      e.preventDefault();
      flip();
    } else if (e.key === 'ArrowRight') move(1);
    else if (e.key === 'ArrowLeft') move(-1);
  }

  function init() {
    kanjiPanel = new Minna.ui.KanjiPanel(byId('c-kp'));
    bindLessonChips(byId('c-chips'), 'cardLessons', rebuild);
    byId('c-onlyU').addEventListener('change', (e) => { progress.updateConfig({ cardsOnlyUnknown: e.target.checked }); rebuild(true); });
    byId('c-rev').addEventListener('change', (e) => { progress.updateConfig({ cardsReverse: e.target.checked }); deck.flipped = false; renderCard(); });
    byId('c-pics').addEventListener('change', (e) => { progress.updateConfig({ showPics: e.target.checked }); renderCard(); renderTable(); });
    byId('c-prev').addEventListener('click', () => move(-1));
    byId('c-next').addEventListener('click', () => move(1));
    byId('c-flip').addEventListener('click', flip);
    byId('c-markY').addEventListener('click', () => mark(true));
    byId('c-markN').addEventListener('click', () => mark(false));
    byId('c-shuf').addEventListener('click', () => { deck.shuffled = true; rebuild(); });
    byId('c-order').addEventListener('click', () => { deck.shuffled = false; rebuild(); });
    byId('c-say').addEventListener('click', () => speak(current()));
  }

  Minna.views.cards = { init, render, onKey };
})(window.Minna);
