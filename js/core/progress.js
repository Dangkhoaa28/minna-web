/**
 * Kho tiến độ học: thẻ ôn tập, nhật ký theo ngày, cấu hình người dùng.
 * Mọi thay đổi đi qua module này để luôn được lưu xuống localStorage.
 */
(function (Minna) {
  'use strict';

  const { storage, utils, srs, vocab, lang } = Minna.core;

  const LANG_CODE = lang ? lang.getCode() : 'ja';
  const STORAGE_KEY = (lang && lang.current().storageKey) || 'mnn-app';
  const LEGACY_KNOWN_KEY = 'mnn-known';
  const LEGACY_SELECTION_KEY = 'mnn-sel';
  const SCHEMA_VERSION = 8; // 7: thêm mistakes (từ khó) và log.ld (số bài xong); 8: thêm custom (từ tự thêm ở Ôn tập)
  const HARD_MIN_ERRORS = 2;
  const HARD_WINDOW_DAYS = 30;
  const HARD_FIX_STREAK = 3;
  const HARD_SHOW = 8;
  const HARD_MAX_LOG = 10;

  /** Trạng thái của một từ. */
  const Status = Object.freeze({ NEW: 'new', LEARNING: 'learn', KNOWN: 'known' });

  function defaultConfig() {
    const isZh = LANG_CODE === 'zh';
    return {
      newPerDay: 10,
      learnLessons: [isZh ? 1001 : 25],
      quizLessons: [isZh ? 1001 : 25],
      cardLessons: [isZh ? 1001 : 25],
      quizSize: 10,
      quizMode: 'choice',
      quizMix: { meaning: 25, listen: 25, type: 25, sentence: 25 },
      furigana: true,
      cardsOnlyUnknown: false,
      cardsReverse: false,
      showPics: true,
      theme: 'winter',
      lessonLevel: isZh ? 'hsk1' : 'n4',
      grammarSet: isZh ? 'hsk1' : 'minna',
      grammarGroup: isZh ? 'hsk1-1' : 'm25',
      kanjiLevel: 'n5',
      kanjiPerDay: 5,
      radicalGroup: 'common',
      radicalPerDay: 5,
      updatedAt: 0,
      ...(isZh ? {
        zhLessons: [1001],
        zhCurrent: null,
        zhChunk: 5,
        zhWriteStep: true,
        zhQuizMode: 'choice',
        zhAutoChars: false,
        zhPinyinDone: false,
        zhPinyinSkipped: false,
        zhPinyinBest: 0,
        zhOnboarded: false,
      } : {}),
    };
  }

  function emptyState() {
    return { v: SCHEMA_VERSION, cards: {}, log: {}, grammar: {}, listen: {}, writing: {}, mistakes: {}, custom: {}, seen: {}, config: defaultConfig() };
  }

  /**
   * Bản 1 xếp từ N3/N2 theo あいうえお; bản 2 xếp theo độ phổ biến nên mã "phần:vị trí:cách đọc" đổi.
   * Chuyển thẻ sang mã mới theo bảng window.VOCAB_ID_MAP_V1 để không mất tiến độ.
   */
  function remapVocabV1(state) {
    const map = window.VOCAB_ID_MAP_V1 || {};
    const cards = {};
    for (const id in state.cards) {
      const card = state.cards[id];
      const m = /^(\d+):(\d+):(.*)$/.exec(id);
      let next = id;
      if (m && Number(m[1]) > 100) {
        const to = map[m[1]]?.[Number(m[2])];
        if (to) next = `${to[0]}:${to[1]}:${m[3]}`;
      }
      if (!cards[next] || (card.t || 0) > (cards[next].t || 0)) cards[next] = card;
    }
    const config = { ...state.config };
    for (const key of ['learnLessons', 'quizLessons', 'cardLessons']) {
      if (!Array.isArray(config[key])) continue;
      const kept = config[key].filter((l) => vocab.byLesson[l]);
      config[key] = kept.length ? kept : [25];
    }
    return { ...state, v: SCHEMA_VERSION, cards, config };
  }

  /** Chuyển id thẻ từ HSK 4-6 khi chia lại bài theo chủ đề (theo window.VOCAB_ZH_ID_MAP). */
  function remapVocabZh(state) {
    const map = window.VOCAB_ZH_ID_MAP || {};
    const cards = {};
    for (const id in state.cards) {
      const card = state.cards[id];
      const next = map[id] || id;
      if (!cards[next] || (card.t || 0) > (cards[next].t || 0)) cards[next] = card;
    }
    return { ...state, v: SCHEMA_VERSION, cards };
  }

  /** Chuyển dữ liệu từ các phiên bản cũ sang cấu trúc hiện tại. */
  function migrate(saved) {
    let state = migrateShape(saved);
    if (saved && (saved.v || 0) < 2) state = remapVocabV1(state);
    if (LANG_CODE === 'zh' && saved && (saved.v || 0) < 6) state = remapVocabZh(state);
    return state;
  }

  function migrateShape(saved) {
    if (!saved) {
      const state = emptyState();
      if (LANG_CODE !== 'ja') return state;
      const today = utils.todayKey();
      for (const id of storage.read(LEGACY_KNOWN_KEY, [])) {
        if (!vocab.byId[id]) continue;
        state.cards[id] = {
          iv: srs.KNOWN_INTERVAL, ef: 2.5, r: 2, l: 0,
          due: utils.addDays(today, srs.KNOWN_INTERVAL), t: Date.now(),
        };
      }
      const oldSelection = storage.read(LEGACY_SELECTION_KEY, null);
      if (Array.isArray(oldSelection) && oldSelection.length) state.config.cardLessons = oldSelection;
      return state;
    }
    // Bản trước dùng tên trường ngắn (w, cfg.np, cfg.ls ...).
    if (saved.w && !saved.cards) {
      const c = saved.cfg || {};
      return {
        v: SCHEMA_VERSION,
        cards: saved.w,
        log: saved.log || {},
        grammar: {},
        config: {
          ...defaultConfig(),
          newPerDay: c.np ?? 10,
          learnLessons: c.ls ?? [25],
          quizLessons: c.qls ?? [25],
          cardLessons: c.cls ?? [25],
          quizSize: c.qn ?? 10,
          cardsOnlyUnknown: !!c.cOnly,
          cardsReverse: !!c.cRev,
          updatedAt: c.upd || 0,
        },
      };
    }
    const mergedConfig = { ...defaultConfig(), ...saved.config };
    if (LANG_CODE === 'zh' && (saved.v || 0) < 4) {
      const hasZhLessons = Array.isArray(saved.config?.zhLessons) && saved.config.zhLessons.length;
      if (!hasZhLessons) {
        const combined = [...new Set([
          ...(saved.config?.learnLessons || []),
          ...(saved.config?.quizLessons || []),
          ...(saved.config?.cardLessons || []),
        ].filter((l) => typeof l === 'number' && l > 0))].sort((a, b) => a - b);
        if (combined.length) mergedConfig.zhLessons = combined;
      }
    }
    const seededMistakes = {};
    if (LANG_CODE === 'zh' && (saved.v || 0) < 7 && !saved.mistakes) {
      const cutoff = utils.addDays(utils.todayKey(), -(HARD_WINDOW_DAYS - 1));
      for (const [id, c] of Object.entries(saved.cards || {})) {
        if (!vocab.byId[id] || (c.l || 0) < HARD_MIN_ERRORS) continue;
        if (c.lr && c.lr >= cutoff) {
          seededMistakes[id] = { e: [{ d: c.lr, k: 'forgot' }, { d: c.lr, k: 'forgot' }], ok: 0, okd: null, t: c.t || Date.now() };
        }
      }
    }
    const mistakes = (saved && saved.mistakes) || seededMistakes;
    return { ...emptyState(), ...saved, v: SCHEMA_VERSION, writing: (saved && saved.writing) || {}, mistakes, custom: (saved && saved.custom) || {}, seen: (saved && saved.seen) || {}, config: mergedConfig };
  }

  const savedState = storage.read(STORAGE_KEY, null);
  let state = migrate(savedState);
  // Lưu ngay bản đã chuyển mã, để lần mở sau không chuyển lại lần nữa.
  if (savedState && (savedState.v || 0) < SCHEMA_VERSION) storage.write(STORAGE_KEY, state);
  const listeners = new Set();

  /* ---------- từ tự thêm (mục Ôn tập) ---------- */

  const CUSTOM_PREFIX = 'u:';
  const isCustomId = (id) => typeof id === 'string' && id.startsWith(CUSTOM_PREFIX);

  /** Đưa các từ tự thêm vào vocab.byId để lịch ôn, phiên ôn và kiểm tra dùng được như từ trong sách. */
  function registerCustom() {
    if (!state.custom) state.custom = {};
    for (const id of Object.keys(vocab.byId)) {
      if (isCustomId(id) && (!state.custom[id] || state.custom[id].del)) delete vocab.byId[id];
    }
    for (const [id, w] of Object.entries(state.custom || {})) {
      if (w.del) continue;
      vocab.byId[id] = { id, lesson: null, custom: true, kanji: w.kanji || '', reading: w.reading || w.kanji || '', meaning: w.meaning || '', ex: null };
    }
  }
  registerCustom();

  /** Thẻ ôn theo ngày từ trước (chưa có dt): tính giờ ôn chính xác = lần ôn gần nhất + số ngày của khoảng ôn. */
  function backfillDueTimes() {
    let changed = false;
    for (const c of Object.values(state.cards || {})) {
      if (!c || c.dt || srs.isRelearning(c) || !c.lr || !(c.iv > 0)) continue;
      c.dt = c.lr + c.iv * 86400000;
      changed = true;
    }
    return changed;
  }
  if (backfillDueTimes()) storage.write(STORAGE_KEY, state);

  /* ---------- từ đã xem khi học bài ---------- */

  /** Bài đã xem hết từ từ trước (đang chờ kiểm tra) thì ghi các từ đó là đã xem. */
  function backfillSeen() {
    if (!state.seen) state.seen = {};
    let changed = false;
    for (const l of Object.keys((state.config && state.config.quizReady) || {})) {
      for (const w of vocab.wordsOf([Number(l)])) {
        if (!state.seen[w.id]) { state.seen[w.id] = Date.now(); changed = true; }
      }
    }
    return changed;
  }
  if (backfillSeen()) storage.write(STORAGE_KEY, state);

  /** Đã xem từ này trong lượt học bài chưa. Thêm vào Ôn tập không tính là đã xem. */
  function isSeen(id) {
    return Boolean(state.seen && state.seen[id]);
  }

  /** Ghi các từ là đã xem khi học bài. Trả về true nếu có từ mới được ghi. */
  function markSeen(ids, now = Date.now()) {
    if (!state.seen) state.seen = {};
    let changed = false;
    for (const id of [].concat(ids || [])) {
      if (!id || state.seen[id] || !vocab.byId[id]) continue;
      state.seen[id] = now;
      changed = true;
    }
    if (changed) persist();
    return changed;
  }

  function persist(notify = true) {
    storage.write(STORAGE_KEY, state);
    if (notify) listeners.forEach((fn) => fn(state));
  }

  function dayLog(dateKey) {
    if (!state.log[dateKey]) state.log[dateKey] = { n: 0, r: 0, q: 0, qc: 0 };
    return state.log[dateKey];
  }

  /* ---------- truy vấn ---------- */

  function statusOf(id) {
    const card = state.cards[id];
    if (!card) return Status.NEW;
    return card.iv >= srs.KNOWN_INTERVAL && !srs.isRelearning(card) ? Status.KNOWN : Status.LEARNING;
  }

  function cardOf(id) {
    return state.cards[id] || null;
  }

  function countByStatus(words = vocab.all) {
    const counts = { [Status.NEW]: 0, [Status.LEARNING]: 0, [Status.KNOWN]: 0 };
    for (const w of words) counts[statusOf(w.id)] += 1;
    return counts;
  }

  const byDue = (a, b) => srs.dueTime(state.cards[a]) - srs.dueTime(state.cards[b]);

  /** Các từ đến hạn ôn (hạn <= hôm nay; từ vừa quên thì đủ 4 giờ), hạn sớm nhất trước. */
  const isReviewableId = (id) => Boolean(
    vocab.byId[id] || (
      LANG_CODE === 'zh' &&
      state.config.zhAutoChars &&
      id.startsWith('k:') &&
      window.HANZI_ZH &&
      window.HANZI_ZH[id.slice(2)]
    )
  );

  function dueIds() {
    const today = utils.todayKey();
    const now = Date.now();
    return Object.keys(state.cards)
      .filter((id) => isReviewableId(id) && srs.isDue(state.cards[id], today, now))
      .sort(byDue);
  }

  /** Toàn bộ lịch ôn: [{ id, card }] của các từ đã học, hạn sớm nhất trước (cùng hạn thì khoảng ôn ngắn trước). */
  function schedule() {
    return Object.keys(state.cards)
      .filter((id) => isReviewableId(id))
      .map((id) => ({ id, card: state.cards[id] }))
      .sort((a, b) => srs.dueTime(a.card) - srs.dueTime(b.card) || a.card.iv - b.card.iv);
  }

  /** Số từ cần ôn vào ngày `dateKey`; nếu `includeOverdue` thì tính cả từ quá hạn. */
  function dueCountOn(dateKey, includeOverdue) {
    let n = 0;
    for (const id in state.cards) {
      if (!isReviewableId(id)) continue;
      const due = state.cards[id].due;
      if (includeOverdue ? due <= dateKey : due === dateKey) n += 1;
    }
    return n;
  }

  /** Số từ ôn được đang quá hạn (hạn < hôm nay). */
  function overdueCount() {
    const today = utils.todayKey();
    let n = 0;
    for (const id in state.cards) {
      if (!isReviewableId(id)) continue;
      if (state.cards[id].due < today) n += 1;
    }
    return n;
  }

  /** Các từ vựng (id) đã học hoặc ôn trong ngày `dateKey` mà hiện không còn đến hạn. Mỗi từ tính một lần. */
  function wordsDoneOn(dateKey) {
    const start = utils.dayStart(dateKey);
    const end = utils.dayStart(utils.addDays(dateKey, 1));
    const today = utils.todayKey();
    const now = Date.now();
    return Object.keys(state.cards).filter((id) => {
      const c = state.cards[id];
      const t = c.lr || c.t || 0;
      return isReviewableId(id) && t >= start && t < end && !srs.isDue(c, today, now);
    });
  }

  function newLeftToday() {
    const learned = state.log[utils.todayKey()]?.n || 0;
    return Math.max(0, state.config.newPerDay - learned);
  }

  function activityOn(dateKey) {
    const l = state.log[dateKey];
    return l ? l.n + l.r + l.q + (l.kn || 0) + (l.kr || 0) + (l.rn || 0) + (l.rr || 0) : 0;
  }

  /** Số ngày học liên tục, tính đến hôm nay (hoặc hôm qua nếu hôm nay chưa học). */
  function streak() {
    let day = utils.todayKey();
    if (!activityOn(day)) day = utils.addDays(day, -1);
    let n = 0;
    while (activityOn(day)) {
      n += 1;
      day = utils.addDays(day, -1);
    }
    return n;
  }

  /** Nhật ký một ngày: { n: từ mới, r: lượt ôn, q: câu kiểm tra, qc: câu đúng, kn: kanji mới, kr: lượt ôn kanji, rn/rr: bộ thủ mới/lượt ôn }. */
  function logOn(dateKey) {
    return { n: 0, r: 0, q: 0, qc: 0, ...(state.log[dateKey] || {}) };
  }

  /** Chuỗi ngày học dài nhất từ trước tới nay. */
  function bestStreak() {
    const days = Object.keys(state.log).filter(activityOn).sort();
    let best = 0;
    let run = 0;
    let prev = null;
    for (const day of days) {
      run = prev && utils.addDays(prev, 1) === day ? run + 1 : 1;
      best = Math.max(best, run);
      prev = day;
    }
    return best;
  }

  /** Các từ hay quên nhất: quên nhiều lần nhất, cùng số lần thì độ khó (FSRS) cao hơn trước. */
  function hardestWords(limit = 8) {
    return Object.keys(state.cards)
      .filter((id) => vocab.byId[id] && state.cards[id].l > 0)
      .sort((a, b) => state.cards[b].l - state.cards[a].l || hardness(state.cards[b]) - hardness(state.cards[a]))
      .slice(0, limit);
  }

  /** Độ khó để so sánh: dùng d của FSRS, thẻ cũ thì suy từ hệ số dễ. */
  const hardness = (c) => (c.d != null ? c.d : 5 + (2.5 - (c.ef ?? 2.5)) * 4);

  const dayKeyOf = (ts) => {
    const d = new Date(ts);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  /** Ghi một lần sai cho từ ở chế độ zh; đặt chuỗi đúng liên tiếp về 0. */
  function recordMistake(id, kind, extra, now = Date.now()) {
    if (!vocab.byId[id]) return;
    if (!state.mistakes) state.mistakes = {};
    const today = dayKeyOf(now);
    const cur = state.mistakes[id] || { e: [], ok: 0, okd: null, t: 0 };
    const recent = (cur.e || []).slice();
    const entry = { d: today, k: kind || 'forgot' };
    if (extra) entry.x = extra;
    recent.push(entry);
    state.mistakes[id] = {
      e: recent.slice(-HARD_MAX_LOG),
      ok: 0,
      okd: null,
      t: now,
      ...(cur.pin ? { pin: true } : {}),
    };
    persist();
  }

  /** Ghi một lần trả lời đúng cho từ đang nằm trong danh sách từ khó (tối đa 1 lần/ngày). */
  function recordCorrect(id, now = Date.now()) {
    if (!state.mistakes || !state.mistakes[id]) return { fixed: false };
    const today = dayKeyOf(now);
    const m = state.mistakes[id];
    m.e = m.e || [];
    if (!m.e.length && !m.pin) {
      delete state.mistakes[id];
      persist();
      return { fixed: false };
    }
    if (m.okd === today) return { fixed: false, streak: m.ok || 0 };
    m.ok = (m.ok || 0) + 1;
    m.okd = today;
    m.t = now;
    if (m.ok >= HARD_FIX_STREAK) {
      delete state.mistakes[id];
      persist();
      return { fixed: true };
    }
    persist();
    return { fixed: false, streak: m.ok };
  }

  /**
   * Danh sách từ khó: từ bạn tự đánh dấu "khó" và từ sai từ 2 lần trở lên (không giới hạn thời gian).
   * Từ tự đánh dấu xếp trước, rồi nhiều lỗi nhất, rồi mới nhất. Đúng 3 lần liền (mỗi ngày 1 lần) thì ra khỏi danh sách.
   */
  function hardList() {
    const out = [];
    for (const [id, m] of Object.entries(state.mistakes || {})) {
      if (!vocab.byId[id]) continue;
      const errs = m.e || [];
      if (!m.pin && errs.length < HARD_MIN_ERRORS) continue;
      const lastItem = errs[errs.length - 1] || { d: dayKeyOf(m.t || Date.now()), k: 'pin' };
      out.push({
        id,
        count: errs.length,
        last: lastItem.d,
        kind: lastItem.k,
        x: lastItem.x || '',
        ok: m.ok || 0,
        pin: Boolean(m.pin),
      });
    }
    return out.sort((a, b) => Number(b.pin) - Number(a.pin) || b.count - a.count || (b.last > a.last ? 1 : b.last < a.last ? -1 : 0));
  }

  /** Từ đang nằm trong danh sách Từ khó? */
  function isHard(id) {
    const m = state.mistakes && state.mistakes[id];
    return Boolean(m && (m.pin || (m.e || []).length >= HARD_MIN_ERRORS));
  }

  /** Tự đánh dấu / bỏ đánh dấu một từ là khó (vào hoặc ra khỏi mục Từ khó ngay). Trả về trạng thái mới. */
  function toggleHard(id, now = Date.now()) {
    if (!vocab.byId[id]) return false;
    if (!state.mistakes) state.mistakes = {};
    if (isHard(id)) {
      delete state.mistakes[id];
      persist();
      return false;
    }
    const cur = state.mistakes[id] || { e: [] };
    state.mistakes[id] = { e: cur.e || [], ok: 0, okd: null, t: now, pin: true };
    persist();
    return true;
  }

  function mistakeOf(id) {
    return (state.mistakes && state.mistakes[id]) || null;
  }

  function markLessonDone() {
    const log = dayLog(utils.todayKey());
    log.ld = (log.ld || 0) + 1;
    persist();
  }

  function lessonDoneToday() {
    return state.log[utils.todayKey()]?.ld || 0;
  }

  function cardCount() {
    return Object.keys(state.cards).length;
  }

  /** Số từ mới trung bình mỗi ngày trong `days` ngày gần nhất (chỉ tính ngày có học). */
  function averageNewPerDay(days = 14) {
    let total = 0;
    let active = 0;
    let day = utils.todayKey();
    for (let i = 0; i < days; i++) {
      const n = state.log[day]?.n || 0;
      if (n) { total += n; active += 1; }
      day = utils.addDays(day, -1);
    }
    return active ? total / active : 0;
  }

  /* ---------- thay đổi ---------- */

  function grade(id, gradeValue) {
    const old = state.cards[id];
    state.cards[id] = srs.review(old, gradeValue, utils.todayKey(), utils.addDays);
    // Từ vào lịch ôn nhờ bấm "+ Ôn tập" giữ dấu m: ôn bao nhiêu lần cũng không tính là đã học bài.
    if (old && old.m) state.cards[id].m = 1;
    const log = dayLog(utils.todayKey());
    const [newKey, reviewKey] = logKeys(id);
    const key = old ? reviewKey : newKey;
    log[key] = (log[key] || 0) + 1;
    persist();
  }

  /** Đánh dấu "đã thuộc" thủ công từ trang Flashcard. */
  function markKnown(id) {
    const old = state.cards[id];
    const card = old ? { ...old } : srs.newCard();
    const now = Date.now();
    card.iv = Math.max(srs.KNOWN_INTERVAL, card.iv || 0);
    card.r = Math.max(2, card.r || 0);
    card.s = Math.max(card.iv, card.s || 0);
    card.d = card.d ?? 5;
    card.st = 2;
    card.lr = now;
    delete card.at;
    delete card.ls;
    card.due = utils.addDays(utils.todayKey(), card.iv);
    card.dt = now + card.iv * 86400000;
    card.t = now;
    state.cards[id] = card;
    if (!old) {
      const log = dayLog(utils.todayKey());
      const key = logKeys(id)[0];
      log[key] = (log[key] || 0) + 1;
    }
    persist();
  }

  /** Danh sách từ tự thêm (mới thêm trước). */
  function customWords() {
    return Object.entries(state.custom || {})
      .filter(([, w]) => !w.del)
      .sort((a, b) => (b[1].t || 0) - (a[1].t || 0))
      .map(([id]) => vocab.byId[id])
      .filter(Boolean);
  }

  /**
   * Tự thêm một từ để ôn. Cần nghĩa và ít nhất chữ viết hoặc cách đọc.
   * Từ được xếp vào lịch ôn, đến hạn ngay hôm nay. Trả về từ vừa thêm hoặc null nếu thiếu thông tin.
   */
  function addCustomWord({ kanji = '', reading = '', meaning = '' } = {}, now = Date.now()) {
    const k = String(kanji).trim();
    const r = String(reading).trim() || k;
    const m = String(meaning).trim();
    if (!r || !m) return null;
    let id = `${CUSTOM_PREFIX}${now.toString(36)}`;
    while (state.custom[id] || state.cards[id]) id += 'x';
    state.custom[id] = { kanji: k, reading: r, meaning: m, t: now };
    state.cards[id] = { ...srs.newCard(), due: utils.todayKey(), t: now };
    registerCustom();
    persist();
    return vocab.byId[id];
  }

  /** Xoá một từ tự thêm (giữ dấu đã xoá để đồng bộ giữa các máy không làm từ hiện lại). */
  function removeCustomWord(id, now = Date.now()) {
    if (!isCustomId(id) || !state.custom[id]) return false;
    state.custom[id] = { ...state.custom[id], del: true, t: now };
    delete state.cards[id];
    if (state.mistakes) delete state.mistakes[id];
    registerCustom();
    persist();
    return true;
  }

  /** Trạng thái ôn tập của một từ: 'none' (chưa có), 'added' (vừa tự thêm, chưa ôn lần nào), 'active' (đang có lịch ôn). */
  function reviewState(id) {
    const c = state.cards[id];
    if (!c) return 'none';
    return c.m && !c.r ? 'added' : 'active';
  }

  /** Lúc đang học, thêm từ vào ôn tập: tạo thẻ đến hạn ngay hôm nay. Bấm lại (khi chưa ôn lần nào) thì bỏ ra. */
  function toggleReview(id, now = Date.now()) {
    if (!vocab.byId[id]) return 'none';
    const st = reviewState(id);
    if (st === 'none') {
      state.cards[id] = { ...srs.newCard(), due: utils.todayKey(), t: now, m: 1 };
      persist();
      return 'added';
    }
    if (st === 'added') {
      delete state.cards[id];
      persist();
      return 'none';
    }
    return st;
  }

  /** Ghi kết quả một câu kiểm tra. Câu sai được đưa vào lịch ôn. */
  /** Ghi một câu kiểm tra. add:false thì từ chưa có trong lịch ôn không bị tự thêm vào khi trả lời sai. */
  function recordQuizAnswer(id, correct, { add = true } = {}) {
    const log = dayLog(utils.todayKey());
    log.q += 1;
    if (correct) {
      log.qc += 1;
      persist();
      return;
    }
    if (state.cards[id]) {
      grade(id, srs.Grade.AGAIN);
    } else if (!add) {
      persist();
    } else {
      const today = utils.todayKey();
      // Từ chưa học mà làm sai: đưa vào lịch ôn hôm nay, nhưng không tính là "từ mới" (không trừ chỉ tiêu từ mới).
      state.cards[id] = { ...srs.review(null, srs.Grade.AGAIN, today, utils.addDays), l: 1, due: today, dt: Date.now() };
      persist();
    }
  }

  function updateConfig(patch, { sync = true } = {}) {
    state.config = { ...state.config, ...patch, updatedAt: Date.now() };
    persist(sync);
  }

  /** Bật/tắt một bài trong danh sách bài đã chọn (key: learnLessons, quizLessons, cardLessons). */
  function toggleLesson(key, lesson) {
    const set = new Set(state.config[key]);
    set.has(lesson) ? set.delete(lesson) : set.add(lesson);
    updateConfig({ [key]: [...set].sort((a, b) => a - b) });
  }

  /* ---------- ngữ pháp ---------- */

  /** Mẫu ngữ pháp đã được đánh dấu "đã thuộc" chưa. */
  function grammarKnown(id) {
    const mark = state.grammar[id];
    return !!(mark && mark.k);
  }

  function setGrammarKnown(id, known) {
    state.grammar[id] = { k: known ? 1 : 0, t: Date.now() };
    persist();
  }

  /** Ghi một câu kiểm tra ngữ pháp. Câu sai bỏ đánh dấu "đã thuộc". */
  function recordGrammarAnswer(id, correct) {
    const log = dayLog(utils.todayKey());
    log.q += 1;
    if (correct) log.qc += 1;
    else if (grammarKnown(id)) state.grammar[id] = { k: 0, t: Date.now() };
    persist();
  }

  /* ---------- kanji ---------- */

  const KANJI_PREFIX = 'k:';
  const RADICAL_PREFIX = 'r:';
  const isKanjiId = (id) => id.startsWith(KANJI_PREFIX);
  const kanjiId = (ch) => KANJI_PREFIX + ch;
  const radicalId = (n) => RADICAL_PREFIX + n;

  /** Khóa nhật ký [mới, ôn] theo loại thẻ: từ vựng n/r, kanji kn/kr, bộ thủ rn/rr. */
  function logKeys(id) {
    if (id.startsWith(KANJI_PREFIX)) return ['kn', 'kr'];
    if (id.startsWith(RADICAL_PREFIX)) return ['rn', 'rr'];
    return ['n', 'r'];
  }

  /** Các thẻ (theo id) đến hạn hôm nay, hạn sớm nhất trước. */
  function dueAmong(ids) {
    const today = utils.todayKey();
    const now = Date.now();
    return ids.filter((id) => srs.isDue(state.cards[id], today, now)).sort(byDue);
  }

  /** Số bộ thủ mới còn được học hôm nay. */
  function radicalNewLeftToday() {
    const learned = state.log[utils.todayKey()]?.rn || 0;
    return Math.max(0, (state.config.radicalPerDay || 5) - learned);
  }

  /** Kanji cần ôn hôm nay (trong danh sách `chars`), hạn sớm nhất trước. */
  function kanjiDue(chars) {
    return dueAmong(chars.map(kanjiId)).map((id) => id.slice(KANJI_PREFIX.length));
  }

  /** Số kanji mới còn được học hôm nay. */
  function kanjiNewLeftToday() {
    const learned = state.log[utils.todayKey()]?.kn || 0;
    return Math.max(0, (state.config.kanjiPerDay || 5) - learned);
  }

  /* ---------- luyện nghe JLPT ---------- */

  /** Kết quả lần làm gần nhất của câu nghe: { ok, n (số lần làm), c (số lần đúng), t } hoặc null. */
  function listenResult(id) {
    return (state.listen || {})[id] || null;
  }

  function recordListen(id, correct) {
    if (!state.listen) state.listen = {};
    const old = state.listen[id] || { n: 0, c: 0 };
    state.listen[id] = { ok: !!correct, n: old.n + 1, c: old.c + (correct ? 1 : 0), t: Date.now() };
    persist();
  }

  /* ---------- luyện viết chữ Hán ---------- */

  function writingOf(ch) {
    return (state.writing || {})[ch] || null;
  }

  function recordWriting(ch, correct, total) {
    if (!state.writing) state.writing = {};
    const old = state.writing[ch] || { n: 0, best: 0 };
    state.writing[ch] = {
      n: old.n + 1,
      best: Math.max(old.best, correct),
      total,
      last: utils.todayKey(),
      t: Date.now(),
    };
    persist();
  }

  /* ---------- sao lưu ---------- */

  /** Gộp hai trạng thái: mỗi thẻ lấy bản mới hơn, nhật ký lấy giá trị lớn hơn. */
  function merge(a, b) {
    const out = emptyState();
    for (const src of [a, b]) {
      for (const id in src.cards) {
        const card = src.cards[id];
        if (!out.cards[id] || (card.t || 0) > (out.cards[id].t || 0)) out.cards[id] = card;
      }
      for (const day in src.log) {
        const target = out.log[day] || (out.log[day] = { n: 0, r: 0, q: 0, qc: 0 });
        for (const k of ['n', 'r', 'q', 'qc', 'kn', 'kr', 'rn', 'rr', 'ld']) target[k] = Math.max(target[k] || 0, src.log[day][k] || 0);
      }
    }
    for (const src of [a, b]) {
      for (const id in src.grammar || {}) {
        const mark = src.grammar[id];
        if (!out.grammar[id] || (mark.t || 0) > (out.grammar[id].t || 0)) out.grammar[id] = mark;
      }
    }
    for (const src of [a, b]) {
      for (const id in src.listen || {}) {
        const mark = src.listen[id];
        if (!out.listen[id] || (mark.t || 0) > (out.listen[id].t || 0)) out.listen[id] = mark;
      }
      for (const ch in src.writing || {}) {
        const mark = src.writing[ch];
        if (!out.writing[ch] || (mark.t || 0) > (out.writing[ch].t || 0)) out.writing[ch] = mark;
      }
      for (const id in src.custom || {}) {
        const w = src.custom[id];
        if (!out.custom[id] || (w.t || 0) > (out.custom[id].t || 0)) out.custom[id] = w;
      }
      for (const id in src.seen || {}) {
        out.seen[id] = Math.max(out.seen[id] || 0, src.seen[id] || 0);
      }
      for (const id in src.mistakes || {}) {
        const m = src.mistakes[id];
        if (!out.mistakes[id] || (m.t || 0) > (out.mistakes[id].t || 0)) out.mistakes[id] = m;
      }
    }
    out.config = (a.config.updatedAt || 0) >= (b.config.updatedAt || 0) ? a.config : b.config;
    // Từ tự thêm đã xoá ở máy này hoặc máy kia thì bỏ luôn thẻ ôn của nó.
    for (const id in out.custom) if (out.custom[id].del) delete out.cards[id];
    return out;
  }

  function exportJson() {
    return JSON.stringify(state);
  }

  /** Bản sao trạng thái hiện tại (dùng để đẩy lên máy chủ). */
  function snapshot() {
    return JSON.parse(JSON.stringify(state));
  }

  /** Gộp một trạng thái lấy từ nơi khác (máy chủ, file sao lưu) vào tiến độ hiện có. */
  function mergeState(other) {
    if (!other || (typeof other.cards !== 'object' && typeof other.w !== 'object')) {
      throw new Error('Dữ liệu tiến độ không hợp lệ');
    }
    state = merge(state, migrate(other));
    registerCustom();
    persist();
  }

  /** Nhập mã sao lưu (định dạng mới hoặc cũ), gộp với tiến độ hiện có. */
  function importJson(text) {
    mergeState(JSON.parse(text));
  }

  function resetProgress() {
    const config = state.config;
    state = emptyState();
    state.config = { ...config, updatedAt: Date.now() };
    registerCustom();
    persist();
  }

  function flush() {
    storage.write(STORAGE_KEY, state);
  }

  /** Lưu kết quả bài tập Bài 0 pinyin (không tạo thẻ FSRS; giữ điểm cao nhất và trạng thái đã xong). */
  function pinyinResult(correct, total) {
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const cfg = state.config;
    return updateConfig({
      zhPinyinBest: Math.max(Number(cfg.zhPinyinBest) || 0, pct),
      zhPinyinDone: Boolean(cfg.zhPinyinDone || pct >= 80),
      zhOnboarded: true,
    });
  }

  Minna.core.progress = {
    Status,
    STORAGE_KEY,
    get config() { return state.config; },
    HARD_MIN_ERRORS,
    HARD_WINDOW_DAYS,
    HARD_FIX_STREAK,
    HARD_SHOW,
    statusOf, cardOf, cardCount, countByStatus, dueIds, overdueCount, wordsDoneOn, schedule, dueCountOn, newLeftToday, activityOn, streak,
    logOn, bestStreak, hardestWords, averageNewPerDay,
    recordMistake, recordCorrect, hardList, isHard, toggleHard, reviewState, toggleReview, mistakeOf, markLessonDone, lessonDoneToday,
    grade, markKnown, recordQuizAnswer, customWords, addCustomWord, removeCustomWord, isCustomId, isSeen, markSeen, updateConfig, toggleLesson,
    grammarKnown, setGrammarKnown, recordGrammarAnswer, listenResult, recordListen, writingOf, recordWriting, pinyinResult,
    kanjiId, isKanjiId, kanjiDue, kanjiNewLeftToday, radicalId, dueAmong, radicalNewLeftToday,
    exportJson, importJson, snapshot, mergeState, resetProgress, flush, emptyState, migrate, merge,
    onChange: (fn) => listeners.add(fn),
  };
})(window.Minna);
